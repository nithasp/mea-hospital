import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: SUB_MENU_ROUTES.competitionsManagement
	},
	{
		path: SUB_MENU_ROUTES.competitionsManagement,
		loadChildren: () => import("./competitions-list/competitions-list.module").then(m => m.CompetitionsListModule)
	},
	{
		path: SUB_MENU_ROUTES.healthLibrary,
		loadChildren: () => import("./health-library-list/health-library-list.module").then(m => m.HealthLibraryListModule)
	},
	{
		path: SUB_MENU_ROUTES.healthReward,
		loadChildren: () => import("./health-reward-list/health-reward-list.module").then(m => m.HealthRewardListModule)
	},
  {
		path: SUB_MENU_ROUTES.newsAndAnnouncement,
		loadChildren: () => import("./news-and-announcement/news-and-announcement.module").then(m => m.NewsAndAnnouncementModule)
	},
  {
		path: SUB_MENU_ROUTES.communityReport,
		loadChildren: () => import("./community-report/community-report.module").then(m => m.CommunityReportModule)
	},
  {
		path: SUB_MENU_ROUTES.meaChatBot,
		loadChildren: () => import("./mea-chat-bot/mea-chat-bot.module").then(m => m.MeaChatBotModule)
	},
  {
		path: SUB_MENU_ROUTES.healthcareCenterDashboard,
		loadChildren: () => import("./healthcare-center-dashboard/healthcare-center-dashboard.module").then(m => m.HealthcareCenterDashboardModule)
	},
  {
		path: SUB_MENU_ROUTES.healthcareCenterSetting,
		loadChildren: () => import("./healthcare-center-setting/healthcare-center-setting.module").then(m => m.HealthcareCenterSettingModule)
	},
  {
		path: SUB_MENU_ROUTES.healthTeam,
		loadChildren: () => import("./health-team/health-team.module").then(m => m.HealthTeamModule)
	},
	{
		path: "**",
		redirectTo: SUB_MENU_ROUTES.competitionsManagement
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class HealthPromotionRoutingModule {}
