const vm = require('vm');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const runCode = async (code, language) => {
  const startTime = Date.now();
  const lang = (language || 'javascript').toLowerCase();

  if (!code || !code.trim()) {
    return {
      stdout: '',
      stderr: 'No code provided to execute.',
      executionTime: '0ms',
      error: true
    };
  }

  // 1. JAVASCRIPT EXECUTION (Node VM Context)
  if (lang === 'javascript' || lang === 'js') {
    return new Promise((resolve) => {
      let logs = [];
      const customConsole = {
        log: (...args) => logs.push(args.map(a => formatArg(a)).join(' ')),
        error: (...args) => logs.push('[ERROR] ' + args.map(a => formatArg(a)).join(' ')),
        warn: (...args) => logs.push('[WARN] ' + args.map(a => formatArg(a)).join(' ')),
        info: (...args) => logs.push('[INFO] ' + args.map(a => formatArg(a)).join(' '))
      };

      const context = vm.createContext({
        console: customConsole,
        setTimeout,
        clearTimeout,
        Math,
        Date,
        Array,
        Object,
        String,
        Number,
        Boolean,
        JSON,
        RegExp
      });

      try {
        const script = new vm.Script(code, { timeout: 4000 });
        const result = script.runInContext(context, { timeout: 4000 });

        if (result !== undefined && logs.length === 0) {
          logs.push(formatArg(result));
        }

        const executionTime = `${Date.now() - startTime}ms`;
        resolve({
          stdout: logs.join('\n') || '(Code executed with no output)',
          stderr: '',
          executionTime,
          error: false
        });
      } catch (err) {
        const executionTime = `${Date.now() - startTime}ms`;
        resolve({
          stdout: logs.join('\n'),
          stderr: err.message || String(err),
          executionTime,
          error: true
        });
      }
    });
  }

  // 2. PYTHON EXECUTION (Subprocess)
  if (lang === 'python' || lang === 'py') {
    return new Promise((resolve) => {
      const tempDir = os.tmpdir();
      const tempFilePath = path.join(tempDir, `script_${Date.now()}.py`);

      fs.writeFile(tempFilePath, code, (err) => {
        if (err) {
          return resolve({
            stdout: '',
            stderr: 'Failed to write temporary script file.',
            executionTime: `${Date.now() - startTime}ms`,
            error: true
          });
        }

        const command = process.platform === 'win32' ? `python "${tempFilePath}"` : `python3 "${tempFilePath}"`;
        exec(command, { timeout: 5000 }, (execErr, stdout, stderr) => {
          fs.unlink(tempFilePath, () => {});
          const executionTime = `${Date.now() - startTime}ms`;

          if (execErr && !stdout && !stderr) {
            return resolve({
              stdout: '',
              stderr: execErr.killed ? 'Execution timed out (5s limit).' : 'Python interpreter not found or failed to run. Make sure Python is installed.',
              executionTime,
              error: true
            });
          }

          resolve({
            stdout: stdout || '(Code executed with no output)',
            stderr: stderr || (execErr ? execErr.message : ''),
            executionTime,
            error: !!stderr || !!execErr
          });
        });
      });
    });
  }

  // 3. CPP EXECUTION
  if (lang === 'cpp' || lang === 'c++') {
    return new Promise((resolve) => {
      const tempDir = os.tmpdir();
      const fileId = Date.now();
      const cppPath = path.join(tempDir, `temp_${fileId}.cpp`);
      const exePath = path.join(tempDir, `temp_${fileId}.exe`);

      fs.writeFile(cppPath, code, (err) => {
        if (err) {
          return resolve({ stdout: '', stderr: 'Failed to write C++ source file.', executionTime: '0ms', error: true });
        }

        const compileCmd = `g++ "${cppPath}" -o "${exePath}"`;
        exec(compileCmd, { timeout: 5000 }, (compileErr, compileStdout, compileStderr) => {
          if (compileErr) {
            fs.unlink(cppPath, () => {});
            return resolve({
              stdout: '',
              stderr: compileStderr || compileErr.message || 'C++ compilation failed. Ensure g++ compiler is installed.',
              executionTime: `${Date.now() - startTime}ms`,
              error: true
            });
          }

          exec(`"${exePath}"`, { timeout: 5000 }, (runErr, stdout, stderr) => {
            fs.unlink(cppPath, () => {});
            fs.unlink(exePath, () => {});
            const executionTime = `${Date.now() - startTime}ms`;

            resolve({
              stdout: stdout || '(Code executed with no output)',
              stderr: stderr || (runErr ? runErr.message : ''),
              executionTime,
              error: !!stderr || !!runErr
            });
          });
        });
      });
    });
  }

  // 4. JAVA EXECUTION
  if (lang === 'java') {
    return new Promise((resolve) => {
      const tempDir = os.tmpdir();
      const javaPath = path.join(tempDir, `Main.java`);

      fs.writeFile(javaPath, code, (err) => {
        if (err) {
          return resolve({ stdout: '', stderr: 'Failed to write Java source file.', executionTime: '0ms', error: true });
        }

        exec(`javac "${javaPath}"`, { timeout: 5000 }, (compileErr, compileStdout, compileStderr) => {
          if (compileErr) {
            fs.unlink(javaPath, () => {});
            return resolve({
              stdout: '',
              stderr: compileStderr || 'Java compilation failed. Make sure javac is installed and class is named Main.',
              executionTime: `${Date.now() - startTime}ms`,
              error: true
            });
          }

          exec(`java -cp "${tempDir}" Main`, { timeout: 5000 }, (runErr, stdout, stderr) => {
            fs.unlink(javaPath, () => {});
            fs.unlink(path.join(tempDir, 'Main.class'), () => {});
            const executionTime = `${Date.now() - startTime}ms`;

            resolve({
              stdout: stdout || '(Code executed with no output)',
              stderr: stderr || (runErr ? runErr.message : ''),
              executionTime,
              error: !!stderr || !!runErr
            });
          });
        });
      });
    });
  }

  return {
    stdout: '',
    stderr: `Language '${language}' code execution is not supported.`,
    executionTime: '0ms',
    error: true
  };
};

function formatArg(arg) {
  if (typeof arg === 'object' && arg !== null) {
    try {
      return JSON.stringify(arg, null, 2);
    } catch (e) {
      return String(arg);
    }
  }
  return String(arg);
}

module.exports = { runCode };
