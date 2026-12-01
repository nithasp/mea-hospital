import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";

@Component({
	selector: "app-remarks",
	standalone: true,
	imports: [CommonModule, TranslocoModule],
	templateUrl: "./remarks.component.html",
	styleUrls: ["./remarks.component.scss"]
})
export class RemarksComponent {
	public remarks = [
		{ remarkStep: 1, remarkDescription: this.translocoService.selectTranslate("remark_step_1", {}, "shared") },
		{ remarkStep: 2, remarkDescription: this.translocoService.selectTranslate("remark_step_2", {}, "shared") },
		{
			remarkStep: 3,
			remarkDescription: this.translocoService.selectTranslate("remark_step_3", {}, "shared")
		}
	];
	public remark_bottom_desc = this.translocoService.selectTranslate("remark_bottom_description", {}, "shared");

	constructor(private translocoService: TranslocoService) {}
}
