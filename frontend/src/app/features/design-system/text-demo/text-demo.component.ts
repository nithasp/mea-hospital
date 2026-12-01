import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

@Component({
	selector: "app-text-demo",
	standalone: true,
	imports: [CommonModule, BlockInfoComponent, TextBadgeComponent, IconComponent],
	templateUrl: "./text-demo.component.html",
	styleUrls: ["./text-demo.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class TextDemoComponent {
	onClick() {
		console.log("Clicked");
	}
}
