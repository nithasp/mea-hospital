import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-accordion-demo",
	standalone: true,
	imports: [CommonModule, BlockInfoComponent, ButtonComponent, IconComponent, AccordionModule],
	templateUrl: "./accordion-demo.component.html",
	styleUrls: ["./accordion-demo.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class AccordionDemoComponent {}
