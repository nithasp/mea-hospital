import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-button-demo",
	standalone: true,
	imports: [CommonModule, CardComponent, BlockInfoComponent, ButtonComponent, IconComponent],
	templateUrl: "./button-demo.component.html",
	styleUrls: ["./button-demo.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ButtonDemoComponent {}
