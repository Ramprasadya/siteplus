import type { Job } from "bullmq";

import {
  connectDB,
  Monitor,
  MonitorCheck,
  evaluateIncident,
} from "@sitepulse/database";

import { checkHttp } from "@sitepulse/monitoring";

import type { HttpCheckJobData } from "@sitepulse/queue";

export async function processHttpCheck(
  job: Job<HttpCheckJobData>
) {
  
  const { monitorId } = job.data;
  if (!job.id) {
    throw new Error("Job ID is missing");
  }

  await connectDB();

  // Ensure the unique jobId index is initialized.
  await MonitorCheck.init();

  const monitor = await Monitor.findById(monitorId);


  if (!monitor) {
    return {
      skipped: true,
      reason: "Monitor not found",
    };
  }

  if (!monitor.isActive) {
    return {
      skipped: true,
      reason: "Monitor is inactive",
    };
  }

  const configVersion = monitor.configVersion;
  const jobId = job.id;

  // Check whether this job has already saved a result.
  let check = await MonitorCheck.findOne({ jobId });

  if (!check) {
    const result = await checkHttp({
      url: monitor.url,
      method: monitor.method,
      timeout: monitor.timeout,
    });

    const currentMonitor = await Monitor.exists({
      _id: monitor._id,
      workspaceId: monitor.workspaceId,
      isActive: true,
      configVersion,
    });

    if (!currentMonitor) {
      return {
        skipped: true,
        reason: "Monitor configuration changed",
      };
    }

    // Insert only if this job has no existing result.
    check = await MonitorCheck.findOneAndUpdate(
      { jobId },
      {
        $setOnInsert: {
          jobId,
          monitorId: monitor._id,
          workspaceId: monitor.workspaceId,
          status: result.status,
          statusCode: result.statusCode,
          responseTime: result.responseTime,
          error: result.error,
          checkedAt: result.checkedAt,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      }
    );
  }

  if (!check) {
    throw new Error("Unable to save monitoring result");
  }

  // Prevent older results from replacing newer results.
  await Monitor.updateOne(
    {
      _id: monitor._id,
      isActive: true,
      $or: [
        { lastCheckedAt: null },
        { lastCheckedAt: { $lte: check.checkedAt } },
      ],
    },
    {
      $set: {
        status: check.status,
        lastCheckedAt: check.checkedAt,
        lastResponseTime: check.responseTime,
        lastStatusCode: check.statusCode,
      },
    }
  );

  const incident = await evaluateIncident(
    monitor._id.toString(),
    monitor.workspaceId.toString(),
    check._id.toString()
  );

  // console.log("Incident evaluation:", incident);

  return {
    monitorId,
    checkId: check._id.toString(),
    url: monitor.url,
    status: check.status,
    statusCode: check.statusCode,
    responseTime: check.responseTime,
    checkedAt: check.checkedAt,
    incident,
  };
}