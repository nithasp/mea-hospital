import { CommonModule } from "@angular/common";
import { Component, Input, OnChanges, OnInit, SimpleChanges, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { NurseStationForm, QueueCounterItemsForm } from "@shared/models/forms/nurse-station.form";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";

@Component({
	selector: "app-serivce-point-setup-list",
	standalone: true,
	imports: [CardComponent, GenericTableModule, TranslocoModule, InputTextComponent, CommonModule],
	templateUrl: "./serivce-point-setup-list.component.html",
	styleUrls: ["./serivce-point-setup-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "facilityResource" }]
})
export class SerivcePointSetupListComponent implements OnInit, OnChanges {
	@Input() numOfslots: number = 0;
	@Input() nurseStationForm: FormGroup<NurseStationForm>;
	@Input() organizationIdUlid: string | null;
	@Input() isEditMode: boolean = true;
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("name") nameTemplate!: TemplateRef<any>;

	public columns: any[] = [];
	public isLoading: boolean = false;

	constructor(private translocoService: TranslocoService, private fb: FormBuilder) {}

	get rowsData(): FormArray<FormGroup<QueueCounterItemsForm>> {
		return this.nurseStationForm.controls?.queue_counter_list as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public addRow() {
		const index = this.rowsData.length;
		this.rowsData.push(
			this.fb.group<QueueCounterItemsForm>({
				idUlid: new FormControl<string | null>(null),
				servicePointNameEng: new FormControl<string | null>(null, {
					validators: [Validators.required],
					nonNullable: true
				}),
				servicePointNameThai: new FormControl<string | null>(null),
				organizationId_Ulid: new FormControl<string | null>(this.organizationIdUlid)
			})
		);
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["numOfslots"] && !changes["numOfslots"].isFirstChange()) {
			this.isLoading = true;
			setTimeout(() => {
				this.adjustRowCount(this.numOfslots);
				this.isLoading = false;
			}, TABLE_LOAD_DELAY);
		}
	}

	ngOnInit(): void {
		this.isLoading = true;
		setTimeout(() => {
			this.setTableConfig();

			const stationQueues = this.nurseStationForm.controls.queue_counter_list.getRawValue();

			this.rowsData.clear();

			if (stationQueues?.length) {
				stationQueues.forEach(row => {
					const newFormRow = this.fb.group<QueueCounterItemsForm>(new QueueCounterItemsForm());
					newFormRow.patchValue(row);
					this.rowsData.push(newFormRow);
				});
			}

			this.isLoading = false;
		}, TABLE_LOAD_DELAY);
	}

	private adjustRowCount(targetRowCount: number) {
		const currentRows = this.rowsData.length;
		if (targetRowCount > currentRows) {
			for (let i = currentRows; i < targetRowCount; i++) {
				this.addRow();
			}
		} else if (targetRowCount < currentRows) {
			for (let i = currentRows; i > targetRowCount; i--) {
				this.rowsData.removeAt(i - 1);
			}
		}
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("service_point_no", {}, "facilityResource"),
				valueFieldPath: null,
				fieldId: "runId",
				width: "20%",
				cellTemplate: this.idTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("service_name_en", {}, "facilityResource"),
				valueFieldPath: ["servicePointNameEng"],
				fieldId: "servicePointNameEng",
				width: "40%",
				cellTemplate: this.nameTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("service_name_th", {}, "facilityResource"),
				valueFieldPath: ["servicePointNameThai"],
				fieldId: "servicePointNameThai",
				width: "40%",
				cellTemplate: this.nameTemplate
			}
		];
	}
}
