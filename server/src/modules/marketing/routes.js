import { Router } from "express";
import authenticate from "../../middleware/authenticate.js";
import authorize from "../../middleware/authorize.js";
import validate from "../../middleware/validate.js";

import * as controller from "./controller.js";
import {
  milestoneSchema,
  teamMemberSchema,
  credentialSchema,
  serviceSchema,
  tutorialVideoSchema,
  faqSchema,
  pressReleaseSchema,
  newsItemSchema,
  contactSubmissionSchema,
  contactStatusUpdateSchema,
  heroConfigUpdateSchema,
  companyInfoUpdateSchema,
  chiefMentorUpdateSchema,
  socialLinksUpdateSchema,
  platformConfigUpdateSchema,
  legalPageUpdateSchema,
} from "../../validators/marketingValidator.js";

const publicRouter = Router();
const adminRouter = Router();

const adminOnly = authorize("ADMIN");

// ─────────────────────────────────────────────────
//  Public Routing Definitions (/api/public/*)
// ─────────────────────────────────────────────────

publicRouter.get("/home", controller.getPublicHome);
publicRouter.get("/landing-page", controller.getPublicHome);
publicRouter.get("/hero", controller.getPublicHero);
publicRouter.get("/company", controller.getPublicCompanyInfo);
publicRouter.get("/mentor", controller.getPublicChiefMentor);
publicRouter.get("/milestones", controller.getPublicMilestones);
publicRouter.get("/founders", controller.getPublicTeam);
publicRouter.get("/team", controller.getPublicTeam);
publicRouter.get("/credentials", controller.getPublicCredentials);
publicRouter.get("/services", controller.getPublicServices);
publicRouter.get("/tutorials", controller.getPublicTutorials);
publicRouter.get("/faqs", controller.getPublicFaqs);
publicRouter.get("/press-releases", controller.getPublicPressReleases);
publicRouter.get("/press-releases/:id", controller.getPublicPressReleaseById);
publicRouter.get("/news", controller.getPublicNews);
publicRouter.get("/news/most-read", controller.getPublicNewsMostRead);
publicRouter.get("/news/:id", controller.getPublicNewsById);
publicRouter.post("/news/:id/view", controller.incrementNewsView);
publicRouter.post("/contact", validate(contactSubmissionSchema), controller.createContactSubmission);
publicRouter.get("/social-links", controller.getPublicSocialLinks);
publicRouter.get("/platform", controller.getPublicPlatformConfig);
publicRouter.get("/legal/:page", controller.getPublicLegalPage);

// ─────────────────────────────────────────────────
//  Admin Routing Definitions (/api/admin/*)
// ─────────────────────────────────────────────────

adminRouter.use(authenticate, adminOnly);

adminRouter.get("/hero", controller.getPublicHero);
adminRouter.put("/hero", validate(heroConfigUpdateSchema), controller.updateHeroConfig);
adminRouter.patch("/hero", validate(heroConfigUpdateSchema), controller.updateHeroConfig);

adminRouter.get("/company", controller.getPublicCompanyInfo);
adminRouter.put("/company", validate(companyInfoUpdateSchema), controller.updateCompanyInfo);
adminRouter.patch("/company", validate(companyInfoUpdateSchema), controller.updateCompanyInfo);

adminRouter.get("/mentor", controller.getAdminChiefMentor);
adminRouter.put("/mentor", validate(chiefMentorUpdateSchema), controller.updateChiefMentor);
adminRouter.patch("/mentor", validate(chiefMentorUpdateSchema), controller.updateChiefMentor);

adminRouter.get("/social-links", controller.getPublicSocialLinks);
adminRouter.put("/social-links", validate(socialLinksUpdateSchema), controller.updateSocialLinks);
adminRouter.patch("/social-links", validate(socialLinksUpdateSchema), controller.updateSocialLinks);

adminRouter.get("/platform", controller.getPublicPlatformConfig);
adminRouter.put("/platform", validate(platformConfigUpdateSchema), controller.updatePlatformConfig);
adminRouter.patch("/platform", validate(platformConfigUpdateSchema), controller.updatePlatformConfig);

adminRouter.get("/legal/:page", controller.getAdminLegalPage);
adminRouter.put("/legal/:page", validate(legalPageUpdateSchema), controller.updateLegalPage);
adminRouter.patch("/legal/:page", validate(legalPageUpdateSchema), controller.updateLegalPage);

// Milestones
adminRouter.get("/milestones", controller.getAdminMilestones);
adminRouter.post("/milestones", validate(milestoneSchema), controller.createMilestone);
adminRouter.put("/milestones/:id", validate(milestoneSchema), controller.updateMilestone);
adminRouter.patch("/milestones/:id", validate(milestoneSchema), controller.updateMilestone);
adminRouter.delete("/milestones/:id", controller.deleteMilestone);

// Founders / Team
adminRouter.get("/founders", controller.getAdminTeam);
adminRouter.get("/team", controller.getAdminTeam);
adminRouter.post("/founders", validate(teamMemberSchema), controller.createTeamMember);
adminRouter.post("/team", validate(teamMemberSchema), controller.createTeamMember);
adminRouter.put("/founders/:id", validate(teamMemberSchema), controller.updateTeamMember);
adminRouter.patch("/founders/:id", validate(teamMemberSchema), controller.updateTeamMember);
adminRouter.put("/team/:id", validate(teamMemberSchema), controller.updateTeamMember);
adminRouter.patch("/team/:id", validate(teamMemberSchema), controller.updateTeamMember);
adminRouter.delete("/founders/:id", controller.deleteTeamMember);
adminRouter.delete("/team/:id", controller.deleteTeamMember);

// Credentials
adminRouter.get("/credentials", controller.getAdminCredentials);
adminRouter.post("/credentials", validate(credentialSchema), controller.createCredential);
adminRouter.put("/credentials/:id", validate(credentialSchema), controller.updateCredential);
adminRouter.patch("/credentials/:id", validate(credentialSchema), controller.updateCredential);
adminRouter.delete("/credentials/:id", controller.deleteCredential);

// Services
adminRouter.get("/services", controller.getAdminServices);
adminRouter.post("/services", validate(serviceSchema), controller.createService);
adminRouter.put("/services/:id", validate(serviceSchema), controller.updateService);
adminRouter.patch("/services/:id", validate(serviceSchema), controller.updateService);
adminRouter.delete("/services/:id", controller.deleteService);

// Tutorials
adminRouter.get("/tutorials", controller.getAdminTutorials);
adminRouter.post("/tutorials", validate(tutorialVideoSchema), controller.createTutorialVideo);
adminRouter.put("/tutorials/:id", validate(tutorialVideoSchema), controller.updateTutorialVideo);
adminRouter.patch("/tutorials/:id", validate(tutorialVideoSchema), controller.updateTutorialVideo);
adminRouter.delete("/tutorials/:id", controller.deleteTutorialVideo);

// FAQs
adminRouter.get("/faqs", controller.getAdminFaqs);
adminRouter.post("/faqs", validate(faqSchema), controller.createFaq);
adminRouter.post("/faqs/generate-draft", controller.generateFaqDraft);
adminRouter.put("/faqs/:id", validate(faqSchema), controller.updateFaq);
adminRouter.patch("/faqs/:id", validate(faqSchema), controller.updateFaq);
adminRouter.delete("/faqs/:id", controller.deleteFaq);

// Press Releases
adminRouter.get("/press-releases", controller.getAdminPressReleases);
adminRouter.post("/press-releases", validate(pressReleaseSchema), controller.createPressRelease);
adminRouter.put("/press-releases/:id", validate(pressReleaseSchema), controller.updatePressRelease);
adminRouter.patch("/press-releases/:id", validate(pressReleaseSchema), controller.updatePressRelease);
adminRouter.delete("/press-releases/:id", controller.deletePressRelease);

// News Items
adminRouter.get("/news", controller.getAdminNews);
adminRouter.post("/news", validate(newsItemSchema), controller.createNewsItem);
adminRouter.put("/news/:id", validate(newsItemSchema), controller.updateNewsItem);
adminRouter.patch("/news/:id", validate(newsItemSchema), controller.updateNewsItem);
adminRouter.delete("/news/:id", controller.deleteNewsItem);

// Contact Submissions Moderation
adminRouter.get("/contact-submissions", controller.getAdminContactSubmissions);
adminRouter.get("/contact-submissions/:id", controller.getContactSubmissionById);
adminRouter.put("/contact-submissions/:id/status", validate(contactStatusUpdateSchema), controller.updateContactSubmissionStatus);
adminRouter.patch("/contact-submissions/:id/status", validate(contactStatusUpdateSchema), controller.updateContactSubmissionStatus);
adminRouter.delete("/contact-submissions/:id", controller.deleteContactSubmission);

export { publicRouter as publicMarketingRoutes, adminRouter as adminMarketingRoutes };
