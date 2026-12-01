@app @app-openapi-contract @public
Feature: App OpenAPI Contract

  Scenario: Matching the generated OpenAPI document against the committed baseline
    Given the client retrieves the application reference docs JSON
    Then the application reference docs JSON should match the committed OpenAPI baseline

  Scenario: Documenting the API-key security scheme and the shared error responses
    Given the client retrieves the application reference docs JSON
    Then the application reference docs JSON should document the API-key security scheme and the shared error responses
