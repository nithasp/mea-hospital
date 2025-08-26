import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { ICON_REGISTRIES } from "@shared/constants/icon-registries";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-icons-demo",
	standalone: true,
	imports: [CommonModule, CardComponent, BlockInfoComponent, IconComponent],
	templateUrl: "./icons-demo.component.html",
	styleUrls: ["./icons-demo.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class IconsDemoComponent {
	data = ICON_REGISTRIES;
}
