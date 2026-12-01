import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-update-at-info-v2",
	standalone: true,
	imports: [CommonModule, IconComponent, TranslocoModule],
	templateUrl: "./update-at-info-v2.component.html",
	styleUrls: ["./update-at-info-v2.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class UpdateAtInfoV2Component {
	@Input() updatedAt?: string = "";
	@Input() updatedBy?: string = "";
	@Input() type: "updated" | "created" | "requested" = "updated";
	@Input() borderColor: string = "border-accent-100";
	@Input() border: string = "";
	@Input() isVerticalSmall: boolean = false;
	@Input() classRoot: string = "";
	@Input() textClass: string = "";
}
