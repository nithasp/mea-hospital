import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

@Component({
	selector: "app-popover-demo",
	standalone: true,
	imports: [
		CommonModule,
		CardComponent,
		BlockInfoComponent,
		IconComponent,
		ButtonComponent,
		AvatarComponent,
		TextInfoComponent,
		PopoverModule,
		MatMenuModule
	],
	templateUrl: "./popover-demo.component.html",
	styleUrls: ["./popover-demo.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PopoverDemoComponent {
	textSimple = "Lorem ipsum dolor consectetur adipisicing elit. Beatae molestiae dolor consectetur adipisicing.";
}
