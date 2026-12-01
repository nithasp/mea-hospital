import { Component, TemplateRef, ViewChild } from "@angular/core";
import { HealthLibraryTabNameEnum } from "@shared/enums/health-library.enum";
import { ITabConfig } from "@shared/models/interfaces/computed/ITabConfig";

import { ArticleListComponent } from "./article-list/article-list.component";
import { QuizTestListComponent } from "./quiz-test-list/quiz-test-list.component";
import { VideoClipListComponent } from "./video-clip-list/video-clip-list.component";

@Component({
	selector: "app-health-library-list",
	templateUrl: "./health-library-list.component.html",
	styleUrls: ["./health-library-list.component.scss"]
})
export class HealthLibraryListComponent {
	@ViewChild("tab1") tab1TemplateRef: TemplateRef<any>;
	@ViewChild("tab2") tab2TemplateRef: TemplateRef<any>;

	listingTabs: ITabConfig<HealthLibraryTabNameEnum>[] = [
		{
			tabName: HealthLibraryTabNameEnum.ARTICLE,
			count: 0,
			icon: "appointment",
			path: "./article"
		},
		{
			tabName: HealthLibraryTabNameEnum.VIDEO_CLIP,
			count: 0,
			icon: "appointment",
			path: "./video-clip"
		},
		{
			tabName: HealthLibraryTabNameEnum.QUIZ_TEST,
			count: 0,
			icon: "appointment",
			path: "./quiz-test"
		}
	];

	componentRef: ArticleListComponent | VideoClipListComponent | QuizTestListComponent;

	activateRouteHandler(event: any) {
		this.componentRef = event;
	}
}
