import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TranslocoModule } from "@jsverse/transloco";
import { SearchShortcutComponent } from "@shared/components/feature/search-shortcut/search-shortcut.component";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { IIpdAdmissionNotePhysicalExamAndHistoryForm } from "@shared/models/forms/ipd-admission-note-physical-exam-and-history.form";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";

@Component({
	selector: "app-chief-complaint-and-patient-illness",
	templateUrl: "./chief-complaint-and-patient-illness.component.html",
	styleUrls: ["./chief-complaint-and-patient-illness.component.scss"],
	standalone: true,
	imports: [CommonModule, TranslocoModule, InputTextareaComponent, SearchShortcutComponent, BlockInfoComponent],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChiefComplaintAndPatientIllnessComponent implements OnInit {
	@Input({ required: true }) form: FormGroup<IIpdAdmissionNotePhysicalExamAndHistoryForm>;

	protected readonly ShortcutEnum = ShortcutEnum;

	constructor() {}

	ngOnInit() {}

	protected onComplaintNoteClick(
		note: string,
		type: ShortcutEnum.CHIEF_COMPLAINT | ShortcutEnum.PRESENT_ILLNESS
	): void {
    switch(type) {
      case ShortcutEnum.CHIEF_COMPLAINT: {
        this.form.controls.chiefComplaint.setValue(note);
        this.form.controls.chiefComplaint.markAsDirty();
        break;
      }
      case ShortcutEnum.PRESENT_ILLNESS: {
        this.form.controls.presentIllness.setValue(note);
        this.form.controls.presentIllness.markAsDirty();
        break;
      }
    }
  }
}
