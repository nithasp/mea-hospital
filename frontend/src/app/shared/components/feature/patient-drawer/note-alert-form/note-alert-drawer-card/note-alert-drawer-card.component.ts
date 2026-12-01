import { NgForOf, NgIf } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { NoteAlertFormDataModel } from "@shared/models/forms/note-alert.form";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { LineBreakPipe } from "@shared/pipes/line-break.pipe";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	standalone: true,
	selector: "app-note-alert-drawer-card",
	templateUrl: "./note-alert-drawer-card.component.html",
	imports: [
		BlockInfoDetailComponent,
		NgForOf,
		TranslocoModule,
		NgIf,
		ButtonComponent,
		CardComponent,
		ChipSetComponent,
		CommonDatePipe,
		IconComponent,
		IsEmptyPipe,
		LineBreakPipe,
		MatMenuModule,
		PersonComponent
	],
	styleUrls: ["./note-alert-drawer-card.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class NoteAlertDrawerCardComponent {
	@Input() formData: NoteAlertFormDataModel[] = [];
	@Input() editIndex: number;
	@Input() mode: "view" | "edit" = "view";
	showNote = false;

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		data: NoteAlertFormDataModel;
	}>();
	@Output() deleteClicked = new EventEmitter<number>();

	onEditClicked(index: number, patientAlertNote: NoteAlertFormDataModel) {
		this.editClicked.emit({ index, data: patientAlertNote });
	}

	onDeleteClicked(index: number) {
		this.deleteClicked.emit(index);
	}
}
