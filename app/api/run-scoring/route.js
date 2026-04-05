import { execFile } from "child_process";
import path from "path";

export async function POST() {
  const projectRoot = path.join(process.cwd(), "..");
  const scriptPath = path.join(projectRoot, "jobs", "run_inference.py");

  return new Promise((resolve) => {
    execFile(
      "python3",
      [scriptPath],
      { cwd: path.join(projectRoot, "jobs"), timeout: 60000 },
      (error, stdout, stderr) => {
        if (error) {
          resolve(
            Response.json(
              { success: false, error: error.message, stderr },
              { status: 500 }
            )
          );
        } else {
          // Parse "Predictions written: N" from stdout
          const match = stdout.match(/Predictions written:\s*(\d+)/);
          const count = match ? parseInt(match[1]) : null;
          resolve(
            Response.json({ success: true, stdout, count })
          );
        }
      }
    );
  });
}
