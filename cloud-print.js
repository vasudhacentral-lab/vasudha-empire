// Vasudha Cloud Print Bridge (A4 Documents/Bills vs 4x6 Manual-Feed Photos)
const CLOUD_PRINT_QUEUE_KEY = "vasudha_cloud_print_queue_v1";
const CLOUD_PRINT_R2_URL = "[https://vasudha-r2-worker.vasudhacentral.workers.dev](https://vasudha-r2-worker.vasudhacentral.workers.dev)";
const CLOUD_PRINT_R2_BUCKET = "vasudha-permanent";

function getCloudPrintQueue() {
  try {
    var arr = JSON.parse(localStorage.getItem(CLOUD_PRINT_QUEUE_KEY) || "[]");
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function saveCloudPrintQueue(list) {
  try {
    localStorage.setItem(CLOUD_PRINT_QUEUE_KEY, JSON.stringify((list || []).slice(0, 100)));
  } catch (e) {}
}

async function enqueueCloudPrintJob(opts) {
  var paperSize = (opts && opts.paperSize === "4x6") ? "4x6" : "A4";
  var feedSource = (paperSize === "4x6") ? "manual" : "tray";
  var job = {
    jobId: "cp_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    jobType: (opts && opts.jobType) || (paperSize === "4x6" ? "photo_4x6" : "document_a4"),
    paperSize: paperSize,
    feedSource: feedSource,
    printerProfile: paperSize === "4x6" ? "DCP520DW_4x6_Manual" : "DCP520DW_A4_Tray",
    status: "queued",
    createdAt: new Date().toISOString(),
    title: (opts && opts.title) || "",
    fileData: (opts && opts.fileData) || ""
  };

  var q = getCloudPrintQueue();
  q.unshift(job);
  saveCloudPrintQueue(q);

  if (typeof navigator !== "undefined" && navigator.onLine) {
    try {
      var key = "print-jobs/" + job.jobId + ".json";
      var b64 = "data:application/json;base64," + btoa(unescape(encodeURIComponent(JSON.stringify(job))));
      await fetch(CLOUD_PRINT_R2_URL + "/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bucket: CLOUD_PRINT_R2_BUCKET,
          key: key,
          fileName: job.jobId + ".json",
          contentType: "application/json",
          uploadedAt: job.createdAt,
          base64Data: b64
        })
      });
    } catch (e) {}
  }

  return job;
}
