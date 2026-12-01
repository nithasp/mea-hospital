import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { DoctorProgressNoteComponent } from "./doctor-progress-note.component";
import { TranslocoModule } from "@jsverse/transloco";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { ButtonComponent } from "@ui/button/button.component";
import { DoctorProgressNoteCardComponent } from "./doctor-progress-note-card/doctor-progress-note-card.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { IconComponent } from "@ui/icon/icon.component";
import { InputDayMonthYearComponent } from "@ui/controls/input-day-month-year/input-day-month-year.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

@NgModule({
	imports: [
		CommonModule,
		BlockEmptyComponent,
		TranslocoModule,
		ButtonComponent,
		DoctorProgressNoteCardComponent,
		DeleteDialogWrapperComponent,
    InputDayMonthYearComponent,
    IconComponent,
    LoaderContentComponent
	],
	declarations: [DoctorProgressNoteComponent],
	exports: [DoctorProgressNoteComponent]
})
export class DoctorProgressNoteModule {}
