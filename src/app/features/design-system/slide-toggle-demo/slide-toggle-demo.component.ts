import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";

@Component({
	selector: "app-slide-toggle-demo",
	standalone: true,
	imports: [CommonModule, BlockInfoComponent, InputSlideToggleComponent],
	templateUrl: "./slide-toggle-demo.component.html",
	styleUrls: ["./slide-toggle-demo.component.scss"]
})
export class SlideToggleDemoComponent {}
