import { CommonModule } from "@angular/common";
import { Component, OnInit, ViewChild } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { BaseComponent } from "@shared/components/base/base.component";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { ButtonComponent } from "@ui/button/button.component";
import { ButtonToggleComponent } from "@ui/button-toggle/button-toggle.component";
import { IToggleGroup } from "@ui/button-toggle/button-toggle.interfaces";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

import { FileUploadComponent } from "../../file-upload/file-upload.component";

@Component({
	selector: "app-manage-forms-drawer",
	standalone: true,
	imports: [
		CommonModule,
		DrawerComponent,
		ButtonComponent,
		IconComponent,
		MatMenuModule,
		InputTextComponent,
		TableBaseComponent,
		TextBadgeComponent,
		FlagComponent,
		SelectComponent,
		InputSlideToggleComponent,
		FileUploadComponent,
		ButtonToggleComponent
	],
	templateUrl: "./manage-forms-drawer.component.html",
	styleUrls: ["./manage-forms-drawer.component.scss"]
})
export class ManageFormsDrawerComponent extends BaseComponent implements OnInit {
	@ViewChild("drawerDefault") drawerDefault: DrawerComponent;
	options: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			value: "Lorem ipsum dolor sit amet consectetur, adipisicing elit Eaque libero",
			data: null
		},
		{
			id: 2,
			value: "test 2",
			data: null
		},
		{
			id: 3,
			value: "test 3",
			data: null
		},
		{
			id: 4,
			value: "test 4",
			data: null
		},
		{
			id: 5,
			value: "test 5",
			data: null
		},
		{
			id: 6,
			value: "test 6",
			data: null
		},
		{
			id: 7,
			value: "test 7",
			data: null
		},
		{
			id: 8,
			value: "test 8",
			data: null
		}
	];
	data: IToggleGroup[] = [
		{
			id: 1,
			icon: "align-right"
		},
		{
			id: 2,
			icon: "align-center"
		},
		{
			id: 3,
			icon: "align-left"
		}
	];

	constructor(private noteAlertStateService: NoteAlertStateService) {
		super();
	}

	toggleDrawer(drawer: DrawerComponent) {
		drawer.toggle();
	}

	ngOnInit() {
		this.handleDrawerToggle();
	}

	handleDrawerToggle() {
		this.noteAlertStateService.manageFormDrawerToggle$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.drawerDefault.toggle();
			}
		});
	}
}
