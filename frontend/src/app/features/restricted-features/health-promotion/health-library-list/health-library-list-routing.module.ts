import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { ArticleInfoComponent } from "./article-list/article-info/article-info.component";
import { ArticleListComponent } from "./article-list/article-list.component";
import { QuizTestInfoComponent } from "./quiz-test-list/quiz-test-info/quiz-test-info.component";
import { QuizTestListComponent } from "./quiz-test-list/quiz-test-list.component";
import { VideoClipInfoComponent } from "./video-clip-list/video-clip-info/video-clip-info.component";
import { VideoClipListComponent } from "./video-clip-list/video-clip-list.component";
import { HealthLibraryListComponent } from "./health-library-list.component";

const routes: Routes = [
	{
		path: "",
		component: HealthLibraryListComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "article"
			},
			{
				path: "article",
				pathMatch: "full",
				component: ArticleListComponent
			},

			{
				path: "video-clip",
				pathMatch: "full",
				component: VideoClipListComponent
			},
			{
				path: "quiz-test",
				pathMatch: "full",
				component: QuizTestListComponent
			}
		]
	},
	{
		path: "article-info",
		children: [
			{
				path: "add",
				component: ArticleInfoComponent
			},
			{
				path: "view/:classRoomId",
				data: {
					isViewMode: true
				},
				component: ArticleInfoComponent
			},
			{
				path: "edit/:classRoomId",
				data: {
					isEditMode: true
				},
				component: ArticleInfoComponent
			}
		]
	},
	{
		path: "video-clip-info",
		children: [
			{
				path: "add",
				component: VideoClipInfoComponent
			},
			{
				path: "view/:classRoomId",
				data: {
					isViewMode: true
				},
				component: VideoClipInfoComponent
			},
			{
				path: "edit/:classRoomId",
				data: {
					isEditMode: true
				},
				component: VideoClipInfoComponent
			}
		]
	},
	{
		path: "quiz-test-info",
		children: [
			{
				path: "add",
				component: QuizTestInfoComponent,
				data: {
					isCreateMode: true
				}
			},
			{
				path: "view/:classRoomId",
				data: {
					isViewMode: true
				},
				component: QuizTestInfoComponent
			},
			{
				path: "edit/:classRoomId",
				data: {
					isEditMode: true
				},
				component: QuizTestInfoComponent
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class HealthLibraryListRoutingModule {}
