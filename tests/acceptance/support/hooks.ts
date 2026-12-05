import { After, AfterAll, Before, BeforeAll, setWorldConstructor, Status } from "@cucumber/cucumber";

import { loadEnvTestConfig } from "@acceptance-support/helpers/setup/env.helpers";
import { DEFAULT_SERVER_PORT } from "@acceptance-support/constants/app.constants";
import { assertPayloadsAreDeterministic } from "@acceptance-support/payloads/helpers/payload-determinism.helpers";
import { HOOKS_AFTER_ALL_TIMEOUT_MS, HOOKS_BEFORE_ALL_TIMEOUT_MS } from "@acceptance-support/constants/hooks.constants";
import { killAppProcess } from "@acceptance-support/helpers/setup/process.helpers";
import { flushAndPrintLogTail } from "@acceptance-support/helpers/setup/logging.helpers";
import { printDebugOnScenarioFailure, serveAppForAcceptanceTests } from "@acceptance-support/helpers/setup/setup.helpers";
import { closeTestDatabaseConnection, connectToTestDatabase, resetTestDatabase } from "@acceptance-support/helpers/test-database.helpers";

import type { ITestCaseHookParameter as TestCaseHookParameter } from "@cucumber/cucumber";
import type { AcceptanceHooksProcesses } from "@acceptance-support/types/hooks.types";

import { GoatItWorld } from "@acceptance-support/types/world.types";

setWorldConstructor(GoatItWorld);

const processes: AcceptanceHooksProcesses = {};

async function flushAndPrintScenarioFailureDebug(world: GoatItWorld, scenario: TestCaseHookParameter): Promise<void> {
  const status = scenario.result?.status;

  if (status !== Status.FAILED) {
    return;
  }

  if (processes.appLogs) {
    await flushAndPrintLogTail(processes.appLogs, scenario);
  }

  printDebugOnScenarioFailure(world, scenario);
}

BeforeAll({ timeout: HOOKS_BEFORE_ALL_TIMEOUT_MS }, async() => {
  assertPayloadsAreDeterministic();
  loadEnvTestConfig();

  const workerId = process.env.CUCUMBER_WORKER_ID ?? "0";
  process.env.SERVER_PORT = String(DEFAULT_SERVER_PORT + Number(workerId));
  process.env.MONGODB_DATABASE = `goat-it-test-${workerId}`;

  await connectToTestDatabase();

  const { process: appProcess, appLogs } = await serveAppForAcceptanceTests();
  processes.app = appProcess;
  processes.appLogs = appLogs;
});

Before(async function(this: GoatItWorld) {
  await resetTestDatabase();
  if (!processes.app) {
    throw new Error("The application process was not initialized before the scenario.");
  }
  this.appProcess = processes.app;
});

After(async function(this: GoatItWorld, scenario): Promise<void> {
  try {
    await flushAndPrintScenarioFailureDebug(this, scenario);
  } finally {
    await this.disableMongoReadinessFailpoint();
  }
});

AfterAll({ timeout: HOOKS_AFTER_ALL_TIMEOUT_MS }, async() => {
  await closeTestDatabaseConnection();
  if (processes.app) {
    await killAppProcess(processes.app);
  }
});