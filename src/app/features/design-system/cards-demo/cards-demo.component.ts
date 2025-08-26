import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

@Component({
	selector: "app-cards-demo",
	standalone: true,
	imports: [
		CommonModule,
		BlockInfoComponent,
		BlockInfoDetailComponent,
		TextBadgeComponent,
		ButtonComponent,
		IconComponent,
		MatMenuModule
	],
	templateUrl: "./cards-demo.component.html",
	styleUrls: ["./cards-demo.component.scss"]
})
export class CardsDemoComponent {}
