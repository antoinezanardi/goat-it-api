@app @app-openapi-contract @public
Feature: App OpenAPI Contract

  Scenario: Matching the generated OpenAPI document against the committed baseline
    Given the client retrieves the application reference docs JSON
    Then the application reference docs JSON should match the committed OpenAPI baseline

  Scenario: Documenting the API-key security scheme and the shared error responses
    Given the client retrieves the application reference docs JSON
    Then the application reference docs JSON should declare the API-key security scheme
    And the application reference docs JSON should document the common error responses on every guarded operation
    And the application reference docs JSON should document the not-found responses on every resource-resolving operation
    And the application reference docs JSON should document the conflict responses on conflict-capable operations
