import { Component, TemplateRef, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { ITabConfig } from "@shared/models/interfaces/computed/ITabConfig";
import { NewsAndAnnouncementTabNameEnum } from "@shared/enums/news-and-announcement.enum";
import { NewsComponent } from "./news/news.component";
import { BannerComponent } from "./banner/banner.component";

@Component({
  selector: 'app-news-and-announcement',
  templateUrl: './news-and-announcement.component.html',
  styleUrls: ['./news-and-announcement.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class NewsAndAnnouncementComponent {
	@ViewChild("tab1") tab1TemplateRef: TemplateRef<any>;
	@ViewChild("tab2") tab2TemplateRef: TemplateRef<any>;

  listingTabs: ITabConfig<NewsAndAnnouncementTabNameEnum>[] = [
		{
			tabName: NewsAndAnnouncementTabNameEnum.NEWS,
			count: 0,
			icon: "all-patient",
			path: "./news"
		},
		{
			tabName: NewsAndAnnouncementTabNameEnum.BANNER,
			count: 0,
			icon: "appointment",
			path: "./banner"
		}
	];

	componentRef: NewsComponent | BannerComponent;

	activateRouteHandler(event: any) {
		this.componentRef = event;
	}
}
