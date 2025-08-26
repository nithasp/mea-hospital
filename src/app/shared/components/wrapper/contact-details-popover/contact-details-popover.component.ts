import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { IContactDetailsList } from "@shared/models/interfaces/http/IPayerType";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";

@Component({
	selector: "app-contact-details-popover",
	standalone: true,
	imports: [CommonModule, TranslocoModule],
	templateUrl: "./contact-details-popover.component.html",
	styleUrls: ["./contact-details-popover.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class ContactDetailsPopoverComponent {
	@Input() contactPersons: IContactDetailsList[];
}
