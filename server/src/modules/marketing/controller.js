import asyncHandler from "../../utils/asyncHandler.js";
import { successResponse } from "../../utils/response.js";
import { marketingService } from "./service.js";

// ─────────────────────────────────────────────────
//  Public API Controllers
// ─────────────────────────────────────────────────

export const getPublicHome = asyncHandler(async (req, res) => {
  const data = await marketingService.getPublicHome();
  return successResponse(res, "Public landing page data fetched successfully.", data);
});

export const getPublicHero = asyncHandler(async (req, res) => {
  const data = await marketingService.getHeroConfig();
  return successResponse(res, "Public hero configuration fetched successfully.", data);
});

export const getPublicCompanyInfo = asyncHandler(async (req, res) => {
  const data = await marketingService.getCompanyInfo();
  return successResponse(res, "Public company information fetched successfully.", data);
});

export const getPublicChiefMentor = asyncHandler(async (req, res) => {
  const data = await marketingService.getChiefMentor();
  return successResponse(res, "Chief mentor information fetched successfully.", data);
});

export const getPublicMilestones = asyncHandler(async (req, res) => {
  const data = await marketingService.getPublicMilestones();
  return successResponse(res, "Public milestones fetched successfully.", data);
});

export const getPublicTeam = asyncHandler(async (req, res) => {
  const data = await marketingService.getPublicTeam();
  return successResponse(res, "Public team / founders fetched successfully.", data);
});

export const getPublicCredentials = asyncHandler(async (req, res) => {
  const data = await marketingService.getPublicCredentials();
  return successResponse(res, "Public credentials fetched successfully.", data);
});

export const getPublicServices = asyncHandler(async (req, res) => {
  const category = req.query.category;
  const data = await marketingService.getPublicServices(category);
  return successResponse(res, "Public services fetched successfully.", data);
});

export const getPublicTutorials = asyncHandler(async (req, res) => {
  const data = await marketingService.getPublicTutorials();
  return successResponse(res, "Public tutorials fetched successfully.", data);
});

export const getPublicFaqs = asyncHandler(async (req, res) => {
  const data = await marketingService.getPublicFaqs();
  return successResponse(res, "Public FAQs fetched successfully.", data);
});

export const getPublicPressReleases = asyncHandler(async (req, res) => {
  const data = await marketingService.getPublicPressReleases();
  return successResponse(res, "Public press releases fetched successfully.", data);
});

export const getPublicPressReleaseById = asyncHandler(async (req, res) => {
  const data = await marketingService.getPublicPressReleaseById(req.params.id);
  return successResponse(res, "Public press release details fetched successfully.", data);
});

export const getPublicNews = asyncHandler(async (req, res) => {
  const data = await marketingService.getPublicNews();
  return successResponse(res, "Public news items fetched successfully.", data);
});

export const getPublicNewsMostRead = asyncHandler(async (req, res) => {
  const data = await marketingService.getPublicNewsMostRead();
  return successResponse(res, "Most read news items fetched successfully.", data);
});

export const getPublicNewsById = asyncHandler(async (req, res) => {
  const data = await marketingService.getPublicNewsById(req.params.id);
  return successResponse(res, "Public news item details fetched successfully.", data);
});

export const incrementNewsView = asyncHandler(async (req, res) => {
  const data = await marketingService.incrementNewsView(req.params.id);
  return successResponse(res, "News view count incremented successfully.", data);
});

export const createContactSubmission = asyncHandler(async (req, res) => {
  const data = await marketingService.createContactSubmission(req.body);
  return successResponse(res, "Contact inquiry submitted successfully.", data, 201);
});

export const getPublicSocialLinks = asyncHandler(async (req, res) => {
  const data = await marketingService.getSocialLinks();
  return successResponse(res, "Social links fetched successfully.", data);
});

export const getPublicPlatformConfig = asyncHandler(async (req, res) => {
  const data = await marketingService.getPlatformConfig();
  return successResponse(res, "Platform configuration fetched successfully.", data);
});

export const getPublicLegalPage = asyncHandler(async (req, res) => {
  const page = req.params.page || "privacy";
  const data = await marketingService.getLegalPage(page);
  return successResponse(res, `Legal policy (${page}) fetched successfully.`, data);
});

// ─────────────────────────────────────────────────
//  Admin API Controllers
// ─────────────────────────────────────────────────

export const updateHeroConfig = asyncHandler(async (req, res) => {
  const data = await marketingService.updateHeroConfig(req.body);
  return successResponse(res, "Hero configuration updated successfully.", data);
});

export const updateCompanyInfo = asyncHandler(async (req, res) => {
  const data = await marketingService.updateCompanyInfo(req.body);
  return successResponse(res, "Company information updated successfully.", data);
});

export const getAdminChiefMentor = asyncHandler(async (req, res) => {
  const data = await marketingService.getChiefMentor();
  return successResponse(res, "Admin chief mentor details fetched successfully.", data);
});

export const updateChiefMentor = asyncHandler(async (req, res) => {
  const data = await marketingService.updateChiefMentor(req.body);
  return successResponse(res, "Chief mentor information updated successfully.", data);
});

export const updateSocialLinks = asyncHandler(async (req, res) => {
  const data = await marketingService.updateSocialLinks(req.body);
  return successResponse(res, "Social links updated successfully.", data);
});

export const updatePlatformConfig = asyncHandler(async (req, res) => {
  const data = await marketingService.updatePlatformConfig(req.body);
  return successResponse(res, "Platform configuration updated successfully.", data);
});

export const getAdminLegalPage = asyncHandler(async (req, res) => {
  const page = req.params.page || "privacy";
  const data = await marketingService.getLegalPage(page);
  return successResponse(res, `Admin legal policy (${page}) fetched successfully.`, data);
});

export const updateLegalPage = asyncHandler(async (req, res) => {
  const page = req.params.page || "privacy";
  const data = await marketingService.updateLegalPage(page, req.body);
  return successResponse(res, `Legal policy (${page}) updated successfully.`, data);
});

// Milestones CRUD
export const getAdminMilestones = asyncHandler(async (req, res) => {
  const data = await marketingService.getAdminMilestones();
  return successResponse(res, "Admin milestones list fetched successfully.", data);
});

export const createMilestone = asyncHandler(async (req, res) => {
  const data = await marketingService.createMilestone(req.body);
  return successResponse(res, "Milestone created successfully.", data, 201);
});

export const updateMilestone = asyncHandler(async (req, res) => {
  const data = await marketingService.updateMilestone(req.params.id, req.body);
  return successResponse(res, "Milestone updated successfully.", data);
});

export const deleteMilestone = asyncHandler(async (req, res) => {
  await marketingService.deleteMilestone(req.params.id);
  return successResponse(res, "Milestone deleted successfully.");
});

// Team Member / Founder CRUD
export const getAdminTeam = asyncHandler(async (req, res) => {
  const data = await marketingService.getAdminTeam();
  return successResponse(res, "Admin team members fetched successfully.", data);
});

export const createTeamMember = asyncHandler(async (req, res) => {
  const data = await marketingService.createTeamMember(req.body);
  return successResponse(res, "Team member / founder created successfully.", data, 201);
});

export const updateTeamMember = asyncHandler(async (req, res) => {
  const data = await marketingService.updateTeamMember(req.params.id, req.body);
  return successResponse(res, "Team member / founder updated successfully.", data);
});

export const deleteTeamMember = asyncHandler(async (req, res) => {
  await marketingService.deleteTeamMember(req.params.id);
  return successResponse(res, "Team member / founder deleted successfully.");
});

// Credentials CRUD
export const getAdminCredentials = asyncHandler(async (req, res) => {
  const data = await marketingService.getAdminCredentials();
  return successResponse(res, "Admin credentials fetched successfully.", data);
});

export const createCredential = asyncHandler(async (req, res) => {
  const data = await marketingService.createCredential(req.body);
  return successResponse(res, "Credential created successfully.", data, 201);
});

export const updateCredential = asyncHandler(async (req, res) => {
  const data = await marketingService.updateCredential(req.params.id, req.body);
  return successResponse(res, "Credential updated successfully.", data);
});

export const deleteCredential = asyncHandler(async (req, res) => {
  await marketingService.deleteCredential(req.params.id);
  return successResponse(res, "Credential deleted successfully.");
});

// Services CRUD
export const getAdminServices = asyncHandler(async (req, res) => {
  const data = await marketingService.getAdminServices();
  return successResponse(res, "Admin services list fetched successfully.", data);
});

export const createService = asyncHandler(async (req, res) => {
  const data = await marketingService.createService(req.body);
  return successResponse(res, "Service item created successfully.", data, 201);
});

export const updateService = asyncHandler(async (req, res) => {
  const data = await marketingService.updateService(req.params.id, req.body);
  return successResponse(res, "Service item updated successfully.", data);
});

export const deleteService = asyncHandler(async (req, res) => {
  await marketingService.deleteService(req.params.id);
  return successResponse(res, "Service item deleted successfully.");
});

// Tutorials CRUD
export const getAdminTutorials = asyncHandler(async (req, res) => {
  const data = await marketingService.getAdminTutorials();
  return successResponse(res, "Admin tutorials list fetched successfully.", data);
});

export const createTutorialVideo = asyncHandler(async (req, res) => {
  const data = await marketingService.createTutorialVideo(req.body);
  return successResponse(res, "Tutorial video created successfully.", data, 201);
});

export const updateTutorialVideo = asyncHandler(async (req, res) => {
  const data = await marketingService.updateTutorialVideo(req.params.id, req.body);
  return successResponse(res, "Tutorial video updated successfully.", data);
});

export const deleteTutorialVideo = asyncHandler(async (req, res) => {
  await marketingService.deleteTutorialVideo(req.params.id);
  return successResponse(res, "Tutorial video deleted successfully.");
});

// FAQ CRUD
export const getAdminFaqs = asyncHandler(async (req, res) => {
  const data = await marketingService.getAdminFaqs();
  return successResponse(res, "Admin FAQs list fetched successfully.", data);
});

export const createFaq = asyncHandler(async (req, res) => {
  const data = await marketingService.createFaq(req.body);
  return successResponse(res, "FAQ created successfully.", data, 201);
});

export const updateFaq = asyncHandler(async (req, res) => {
  const data = await marketingService.updateFaq(req.params.id, req.body);
  return successResponse(res, "FAQ updated successfully.", data);
});

export const deleteFaq = asyncHandler(async (req, res) => {
  await marketingService.deleteFaq(req.params.id);
  return successResponse(res, "FAQ deleted successfully.");
});

// Press Release CRUD
export const getAdminPressReleases = asyncHandler(async (req, res) => {
  const data = await marketingService.getAdminPressReleases();
  return successResponse(res, "Admin press releases list fetched successfully.", data);
});

export const createPressRelease = asyncHandler(async (req, res) => {
  const data = await marketingService.createPressRelease(req.body);
  return successResponse(res, "Press release created successfully.", data, 201);
});

export const updatePressRelease = asyncHandler(async (req, res) => {
  const data = await marketingService.updatePressRelease(req.params.id, req.body);
  return successResponse(res, "Press release updated successfully.", data);
});

export const deletePressRelease = asyncHandler(async (req, res) => {
  await marketingService.deletePressRelease(req.params.id);
  return successResponse(res, "Press release deleted successfully.");
});

// News Items CRUD
export const getAdminNews = asyncHandler(async (req, res) => {
  const data = await marketingService.getAdminNews();
  return successResponse(res, "Admin news list fetched successfully.", data);
});

export const createNewsItem = asyncHandler(async (req, res) => {
  const data = await marketingService.createNewsItem(req.body);
  return successResponse(res, "News item created successfully.", data, 201);
});

export const updateNewsItem = asyncHandler(async (req, res) => {
  const data = await marketingService.updateNewsItem(req.params.id, req.body);
  return successResponse(res, "News item updated successfully.", data);
});

export const deleteNewsItem = asyncHandler(async (req, res) => {
  await marketingService.deleteNewsItem(req.params.id);
  return successResponse(res, "News item deleted successfully.");
});

export const generateFaqDraft = asyncHandler(async (req, res) => {
  const data = await marketingService.generateFaqDraft(req.body || {});
  return successResponse(res, "AI FAQ draft generated successfully.", data);
});

// Contact submissions
export const getAdminContactSubmissions = asyncHandler(async (req, res) => {
  const data = await marketingService.getAdminContactSubmissions();
  return successResponse(res, "Inquiry contact submissions list fetched successfully.", data);
});

export const getContactSubmissionById = asyncHandler(async (req, res) => {
  const data = await marketingService.getContactSubmissionById(req.params.id);
  return successResponse(res, "Inquiry contact submission details fetched successfully.", data);
});

export const updateContactSubmissionStatus = asyncHandler(async (req, res) => {
  const data = await marketingService.updateContactSubmissionStatus(req.params.id, req.body);
  return successResponse(res, "Contact inquiry status updated successfully.", data);
});

export const deleteContactSubmission = asyncHandler(async (req, res) => {
  await marketingService.deleteContactSubmission(req.params.id);
  return successResponse(res, "Contact submission deleted successfully.");
});
