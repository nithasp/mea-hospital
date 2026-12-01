import { Component, Input } from "@angular/core";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-tab-links",
	templateUrl: "./tab-links.component.html",
	styleUrls: ["./tab-links.component.scss"]
})
export class TabLinksComponent extends BaseUiComponent {
	@Input() appearance: "underlined" | "boxed" | "block" = "underlined";
}
