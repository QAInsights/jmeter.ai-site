import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { installMethods, products } from "../data/products";

const ROOT = resolve(import.meta.dirname, "../..");
const INSTALL_SH = resolve(ROOT, "public/install.sh");
const INSTALL_PS1 = resolve(ROOT, "public/install.ps1");

describe("One-command installer scripts", () => {
  it("ships install.sh and install.ps1 in public/ with Vercel headers", () => {
    const shContent = readFileSync(INSTALL_SH, "utf-8");
    const ps1Content = readFileSync(INSTALL_PS1, "utf-8");
    const vercel = JSON.parse(readFileSync(resolve(ROOT, "vercel.json"), "utf-8"));

    expect(shContent.startsWith("#!/bin/sh\n")).toBe(true);
    expect(shContent).toContain("QAInsights/jmeter-ai");
    expect(shContent).toContain("sha256");
    expect(shContent).toContain("lib/ext");

    expect(ps1Content).toContain("Install-FeatherWand");
    expect(ps1Content).toContain("QAInsights/jmeter-ai");
    expect(ps1Content).toContain("Get-FileHash");
    expect(ps1Content).toContain("lib\\ext");

    const headerSources = vercel.headers.map((entry: { source: string }) => entry.source);
    expect(headerSources).toContain("/install.sh");
    expect(headerSources).toContain("/install.ps1");
  });

  it("passes POSIX sh syntax checks", () => {
    execFileSync("sh", ["-n", INSTALL_SH]);
  });

  it("exposes one-command installer in installMethods and Feather Wand product installation", () => {
    const oneCmd = installMethods.find((m) => m.id === "one-command");
    expect(oneCmd).toBeDefined();
    const combined = oneCmd!.blocks.map((b) => b.code).join("\n");
    expect(combined).toContain("curl -fsSL https://jmeter.ai/install.sh | sh");
    expect(combined).toContain("irm https://jmeter.ai/install.ps1 | iex");

    const fw = products.find((p) => p.id === "feather-wand")!;
    const fwInstallCode = fw.installation
      .flatMap((s) => (s.commands ? s.commands.map((c) => c.code) : [s.code ?? ""]))
      .join("\n");
    expect(fwInstallCode).toContain("https://jmeter.ai/install.sh");
    expect(fwInstallCode).toContain("https://jmeter.ai/install.ps1");
  });

  it("exposes the VS Code extension registries in homepage and product install data", () => {
    const vscode = installMethods.find((m) => m.id === "vscode");
    expect(vscode?.ctas).toEqual(expect.arrayContaining([
      expect.objectContaining({ url: "https://marketplace.visualstudio.com/items?itemName=qainsights.feather-wand-jmeter" }),
      expect.objectContaining({ url: "https://open-vsx.org/extension/qainsights/feather-wand-jmeter" }),
    ]));
    expect(vscode?.blocks.map((b) => b.code).join("\n")).toContain("code --install-extension qainsights.feather-wand-jmeter");

    const fw = products.find((p) => p.id === "feather-wand")!;
    const installStep = fw.installation.find((step) => step.title === "VS Code Extension");
    expect(installStep?.description).toContain("Visual Studio Marketplace");
    expect(installStep?.description).toContain("Open VSX Registry");
    expect(installStep?.code).toContain("qainsights.feather-wand-jmeter");
    expect(installStep?.code).toContain("https://open-vsx.org/extension/qainsights/feather-wand-jmeter");
  });

  it("prints usage with --help", () => {
    const res = spawnSync("sh", [INSTALL_SH, "--help"], { encoding: "utf-8" });
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("https://jmeter.ai/install.sh");
    expect(res.stdout).toContain("--jmeter-home");
  });

  it("rejects Java versions older than 17 (including 1.8 and 11)", () => {
    const dir = mkdtempSync(join(tmpdir(), "fw-inst-java-"));
    try {
      const fakeJavaHome = join(dir, "jdk");
      mkdirSync(join(fakeJavaHome, "bin"), { recursive: true });
      const fakeJava = join(fakeJavaHome, "bin", "java");
      const fakeJMeter = join(dir, "apache-jmeter-5.6.3");
      mkdirSync(join(fakeJMeter, "bin"), { recursive: true });
      mkdirSync(join(fakeJMeter, "lib", "ext"), { recursive: true });
      writeFileSync(join(fakeJMeter, "bin", "jmeter"), "#!/bin/sh\n");

      for (const ver of ['java version "1.8.0_391"', 'openjdk version "11.0.22"']) {
        writeFileSync(fakeJava, `#!/bin/sh\necho '${ver}' >&2\n`);
        chmodSync(fakeJava, 0o755);

        const res = spawnSync("sh", [INSTALL_SH], {
          encoding: "utf-8",
          env: { ...process.env, JAVA_HOME: fakeJavaHome, JMETER_HOME: fakeJMeter },
        });
        expect(res.status).toBe(1);
        expect(res.stderr).toContain("Java 17 or newer is required");
        expect(res.stderr).toContain("brew install --cask temurin@21");
        expect(res.stderr).toContain("openjdk-21-jdk");
        expect(res.stderr).toContain("java-21-openjdk");
        expect(res.stderr).toContain("export JAVA_HOME=");
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("includes Windows Java hints and monthly free summary across installers", () => {
    const ps1Content = readFileSync(INSTALL_PS1, "utf-8");
    const shContent = readFileSync(INSTALL_SH, "utf-8");

    expect(ps1Content).toContain("winget install EclipseAdoptium.Temurin.21.JDK");
    expect(ps1Content).toContain("JM_LAUNCH");
    expect(ps1Content).toContain("25 free messages/month");
    expect(shContent).toContain("25 free messages/month");
  });

  it("accepts a JMETER_HOME that points to the bin folder", () => {
    const dir = mkdtempSync(join(tmpdir(), "fw-inst-bin-"));
    try {
      const fakeJavaHome = join(dir, "jdk11");
      mkdirSync(join(fakeJavaHome, "bin"), { recursive: true });
      const fakeJava = join(fakeJavaHome, "bin", "java");
      writeFileSync(fakeJava, '#!/bin/sh\necho \'openjdk version "11.0.22"\' >&2\n');
      chmodSync(fakeJava, 0o755);
      const fakeJMeter = join(dir, "apache-jmeter-5.6.3");
      mkdirSync(join(fakeJMeter, "bin"), { recursive: true });
      mkdirSync(join(fakeJMeter, "lib", "ext"), { recursive: true });
      writeFileSync(join(fakeJMeter, "bin", "jmeter"), "#!/bin/sh\n");

      for (const home of [join(fakeJMeter, "bin"), join(fakeJMeter, "bin") + "/"]) {
        const res = spawnSync("sh", [INSTALL_SH], {
          encoding: "utf-8",
          env: { ...process.env, JAVA_HOME: fakeJavaHome, JMETER_HOME: home },
        });
        expect(res.stderr).not.toContain("does not look like an Apache JMeter installation");
        expect(res.stdout).toContain(`using ${fakeJMeter} instead`);
        expect(res.stderr).toContain("Java 17 or newer is required");
      }

      const relative = spawnSync("sh", [INSTALL_SH], {
        cwd: fakeJMeter,
        encoding: "utf-8",
        env: { ...process.env, JAVA_HOME: fakeJavaHome, JMETER_HOME: "bin" },
      });
      expect(relative.stdout).toContain(`using ${fakeJMeter} instead`);
      expect(relative.stderr).toContain("Java 17 or newer is required");

      const brew = join(dir, "homebrew", "opt", "jmeter");
      mkdirSync(join(brew, "bin"), { recursive: true });
      mkdirSync(join(brew, "libexec", "bin"), { recursive: true });
      mkdirSync(join(brew, "libexec", "lib", "ext"), { recursive: true });
      writeFileSync(join(brew, "libexec", "bin", "jmeter"), "#!/bin/sh\n");
      writeFileSync(join(brew, "bin", "jmeter"), `#!/bin/sh\nexec "${join(brew, "libexec")}/bin/jmeter" "$@"\n`);
      const brewRes = spawnSync("sh", [INSTALL_SH], {
        encoding: "utf-8",
        env: { ...process.env, JAVA_HOME: fakeJavaHome, JMETER_HOME: join(brew, "bin") },
      });
      expect(brewRes.stdout).toContain(`using ${brew} instead`);
      expect(brewRes.stderr).toContain("Java 17 or newer is required");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("rejects an invalid explicit JMETER_HOME", () => {
    const dir = mkdtempSync(join(tmpdir(), "fw-inst-jm-"));
    try {
      const fakeJavaHome = join(dir, "jdk17");
      mkdirSync(join(fakeJavaHome, "bin"), { recursive: true });
      const fakeJava = join(fakeJavaHome, "bin", "java");
      writeFileSync(fakeJava, '#!/bin/sh\necho \'openjdk version "17.0.10"\' >&2\n');
      chmodSync(fakeJava, 0o755);

      const res = spawnSync("sh", [INSTALL_SH, "--jmeter-home", dir], {
        encoding: "utf-8",
        env: { ...process.env, JAVA_HOME: fakeJavaHome },
      });
      expect(res.status).toBe(1);
      expect(res.stderr).toContain("does not look like an Apache JMeter installation");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
