import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { TranslocoModule } from "@jsverse/transloco";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

@Component({
	selector: "app-patient-visit-print-modal",
	standalone: true,
	imports: [CommonModule, TranslocoModule, ModalComponent, LoaderContentComponent],
	templateUrl: "./patient-visit-print-modal.component.html",
	styleUrls: ["./patient-visit-print-modal.component.scss"]
})
export class PatientVisitPrintModalComponent {}
