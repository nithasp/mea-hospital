import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";

@Component({
	selector: "app-tooltip-demo",
	standalone: true,
	imports: [CommonModule, ButtonComponent, CardComponent, BlockInfoComponent],
	templateUrl: "./tooltip-demo.component.html",
	styleUrls: ["./tooltip-demo.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class TooltipDemoComponent {}
