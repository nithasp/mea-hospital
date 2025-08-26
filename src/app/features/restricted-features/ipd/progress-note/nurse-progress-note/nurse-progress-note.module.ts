import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { NurseProgressNoteComponent } from "./nurse-progress-note.component";
import { TranslocoModule } from "@jsverse/transloco";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { ButtonComponent } from "@ui/button/button.component";
import { InputDayMonthYearComponent } from "@ui/controls/input-day-month-year/input-day-month-year.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { NurseProgressNoteTableComponent } from "./nurse-progress-note-table/nurse-progress-note-table.component";

@NgModule({
	imports: [
		CommonModule,
		BlockEmptyComponent,
		TranslocoModule,
		ButtonComponent,
		NurseProgressNoteTableComponent,
		DeleteDialogWrapperComponent,
		InputDayMonthYearComponent,
		IconComponent,
		LoaderContentComponent
	],
	declarations: [NurseProgressNoteComponent],
	exports: [NurseProgressNoteComponent]
})
export class NurseProgressNoteModule {}
