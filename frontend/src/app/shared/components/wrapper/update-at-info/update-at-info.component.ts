import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-update-at-info",
	standalone: true,
	imports: [CommonModule, IconComponent, TranslocoModule],
	templateUrl: "./update-at-info.component.html",
	styleUrls: ["./update-at-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class UpdateAtInfoComponent {
	@Input() updatedAt?: string;
	@Input() updatedBy?: string;
	@Input() borderColor: string = "border-accent-100";
	@Input() border: string = "";
	@Input() isVerticalSmall: boolean = false;
}
