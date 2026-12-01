import { SwiperOptions } from "swiper";

import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";
import { AttachmentViewComponent } from "@ui/attachment-view/attachment-view.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";

@Component({
	selector: "app-img-view-demo",
	standalone: true,
	imports: [CommonModule, AttachmentViewComponent, BlockInfoComponent],
	templateUrl: "./img-view-demo.component.html",
	styleUrls: ["./img-view-demo.component.scss"]
})
export class ImgViewDemoComponent {
	images: SwiperItemViewModel[] = [
		{
			path: "https://images.pexels.com/photos/4021775/pexels-photo-4021775.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
			altText: "Example Image 1",
			width: 200,
			height: 200,
			titleText: "Example Title 1",
			style: { border: "1px solid black" },
			id: "1"
		},
		{
			path: "https://images.pexels.com/photos/3825586/pexels-photo-3825586.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
			altText: "Example Image 2",
			titleText: "Example Title 2",
			style: { border: "1px solid red" },
			isPDF: false,
			id: "2"
		},
		{
			path: "assets/images/large-marble.jpg",
			altText: "Example Image 3",
			titleText: "Example Title 3",
			style: { border: "1px solid red" },
			id: "3"
		}
	];

	swiperOptions: SwiperOptions = {
		slidesPerView: 1,
		spaceBetween: 50,
		navigation: true,
		autoplay: true,
		allowTouchMove: true,
		pagination: { clickable: true },
		zoom: true,
		effect: "fade"
	};
}
