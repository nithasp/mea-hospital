import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { NewsAndAnnouncementComponent } from "./news-and-announcement.component";
import { NewsComponent } from "./news/news.component";
import { BannerComponent } from "./banner/banner.component";
import { NewsInfoComponent } from "./news/news-info/news-info.component";
import { BannerInfoComponent } from "./banner/banner-info/banner-info.component";

const routes: Routes = [
	{
		path: "",
		component: NewsAndAnnouncementComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "news"
			},
			{
				path: "news",
				pathMatch: "full",
				component: NewsComponent
			},
			{
				path: "banner",
				pathMatch: "full",
				component: BannerComponent
			}
		]
	},
  {
    path: "news",
    children: [
      {
        path: "add",
        component: NewsInfoComponent
      },
			{
				path: "view/:classRoomId",
				data: {
					isViewMode: true
				},
				component: NewsInfoComponent
			},
			{
				path: "edit/:classRoomId",
				data: {
					isEditMode: true
				},
				component: NewsInfoComponent
			}
    ]
  },
  {
    path: "banner",
    children: [
      {
        path: "add",
        component: BannerInfoComponent
      },
			{
				path: "view/:classRoomId",
				data: {
					isViewMode: true
				},
				component: BannerInfoComponent
			},
			{
				path: "edit/:classRoomId",
				data: {
					isEditMode: true
				},
				component: BannerInfoComponent
			}
    ]
  },
	{
		path: "**",
		redirectTo: "news"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class NewsAndAnnouncementRoutingModule {}
