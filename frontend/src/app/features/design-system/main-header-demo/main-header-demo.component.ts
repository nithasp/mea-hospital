import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { ProfileHeaderComponent } from "@layout/profile-header/profile-header.component";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { IBreadCrumbItem } from "@ui/breadcrumb/breadcrumb.interfaces";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { IconComponent } from "@ui/icon/icon.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

@Component({
	selector: "app-main-header-demo",
	standalone: true,
	imports: [
		CommonModule,
		HeaderModule,
		BreadcrumbComponent,
		ButtonComponent,
		IconComponent,
		BlockInfoComponent,
		TabLinksModule,
		MatMenuModule,
		ChipSetComponent,
		ProfileHeaderComponent,
		TextBadgeComponent,
		TextInfoComponent,
		AvatarComponent
	],
	templateUrl: "./main-header-demo.component.html",
	styleUrls: ["./main-header-demo.component.scss"]
})
export class MainHeaderDemoComponent {
	item: IBreadCrumbItem[] = [
		{
			url: ["first-page"],
			label: "First Page"
		},
		{
			url: ["second-page"],
			label: "Second Page"
		}
	];

	list = [
		{
			title: "HN #",
			description: "23-20120"
		},
		{
			title: "Age",
			description: "23y 5m 12d"
		},
		{
			title: "Gender",
			description: "Female"
		},
		{
			title: "Gender",
			description: "Female"
		},
		{
			title: "Blood Group",
			description: "A +ve"
		}
	];
	chipList: IChipSet[] = [
		{
			id: "chip-1",
			value: "SP"
		},
		{
			id: "chip-2",
			value: "chip-2"
		},
		{
			id: "chip-3",
			value: "chip-3"
		},
		{
			id: "chip-4",
			value: "chip-4"
		},
		{
			id: "chip-5",
			value: "chip-5"
		}
	];
}
