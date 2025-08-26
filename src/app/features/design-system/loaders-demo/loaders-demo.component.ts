import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

@Component({
	selector: "app-loaders-demo",
	standalone: true,
	imports: [CommonModule, CardComponent, BlockInfoComponent, LoaderComponent, LoaderContentComponent],
	templateUrl: "./loaders-demo.component.html",
	styleUrls: ["./loaders-demo.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoadersDemoComponent {}
