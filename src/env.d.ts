/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface Window {
  openBrandLogoModal?: () => void;
  closeBrandLogoModal?: () => void;
  openClientAdminModal?: (mode: 'create' | 'edit', client?: any) => void;
  closeClientAdminModal?: () => void;
  openProjectAdminModal?: (mode: 'create' | 'edit', project?: any) => void;
  closeProjectAdminModal?: () => void;
  openCaseStudyAdminModal?: (mode: 'create' | 'edit', caseStudy?: any) => void;
  closeCaseStudyAdminModal?: () => void;
}

