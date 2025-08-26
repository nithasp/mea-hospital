import { ChangeDetectionStrategy, Component, Input } from "@angular/core";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-accordion",
	templateUrl: "./accordion.component.html",
	styleUrls: ["./accordion.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class AccordionComponent extends BaseUiComponent {
	// TODO: Need to implement non-multi behavior manually
	@Input() isMulti: boolean = true;
}
