import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { LabBloodBankStatusEnum } from "@shared/enums/lab-blood-bank.enum";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";

@Component({
	standalone: true,
	selector: "app-notes-dialog",
	templateUrl: "./notes-dialog.component.html",
	styleUrls: ["./notes-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "labBloodBank" }],
	imports: [CommonModule, TranslocoModule, ButtonComponent, IconComponent, PopoverModule, UpdateAtInfoV2Component]
})
export class NotesDialogComponent implements OnInit {
	@Input() itemIndex: number = 0;
	@Input() notesData: any = {};
	@Input() notesFrom: LabBloodBankStatusEnum;

	public isPopoverVisible = false;
	public bloodBankStatusEnum = LabBloodBankStatusEnum;

	constructor() {}

	ngOnInit() {}
}
