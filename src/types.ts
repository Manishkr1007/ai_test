export interface GenerateTestRequest {
  sourceCode: string;
  language?: string;
  framework?: string;
  fileName?: string;
}

export interface GenerateTestResponse {
  testCode: string;
  framework: string;
  language: string;
}

export interface TestGenerationOptions {
  language?: string;
  framework?: string;
  includeEdgeCases?: boolean;
}
