import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TranslocoModule } from "@jsverse/transloco";
import { IIpdAdmissionNotePhysicalExamAndHistoryForm } from "@shared/models/forms/ipd-admission-note-physical-exam-and-history.form";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";

@Component({
	selector: "app-patient-history",
	templateUrl: "./patient-history.component.html",
	styleUrls: ["./patient-history.component.scss"],
	standalone: true,
	imports: [CommonModule, TranslocoModule, InputTextareaComponent, BlockInfoComponent],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientHistoryComponent implements OnInit {
	@Input({ required: true }) form: FormGroup<IIpdAdmissionNotePhysicalExamAndHistoryForm>;

	constructor() {}

	ngOnInit() {}
}
