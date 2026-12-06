@app @app-health @public
Feature: App Health

  Scenario: Checking application health
    Given the client retrieves the application health
    Then the request should have succeeded with status code 200
    And the application health response should not be cached
    And the application good health should be returned

  Scenario: Checking application health with a HEAD request
    Given the client checks the application health using a HEAD request
    Then the request should have succeeded with status code 200
    And the application health response should not be cached

  @health-failure
  Scenario: Checking the health of a not-ready application
    Given the application readiness probe is failing
    And the client retrieves the application health
    Then the request should have failed with status code 503
    And the application health response should not be cached
    And the application service unavailable health should be returned

  @health-failure
  Scenario: Checking the health of a not-ready application with a HEAD request
    Given the application readiness probe is failing
    And the client checks the application health using a HEAD request
    Then the request should have failed with status code 503
    And the application health response should not be cached