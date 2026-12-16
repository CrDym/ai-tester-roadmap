importScripts("python/pyodide.js");
onmessage = async ({ data }) => {
  let out = "";
  try {
    const py = await loadPyodide({
      indexURL: new URL("python/", self.location.href).href,
      stdout: (s) => out.length < 12000 && (out += s.slice(0, 12000) + "\n"),
    });
    await py.runPythonAsync(data);
    postMessage(out || "已执行，无输出");
  } catch (e) {
    postMessage(String(e));
  }
};
