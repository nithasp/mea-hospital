import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";

import { finalize } from "rxjs";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
@Component({
	selector: "app-individual-order-tables",
	templateUrl: "./individual-order-tables.component.html",
	styleUrls: ["./individual-order-tables.component.scss"]
})
export class IndividualOrderTablesComponent extends BaseComponent implements OnInit {
	@Input({ required: true }) catalogId: number | string;
	@Input({ required: true }) title: string;
	@Input({ required: true }) titleIcon: string;
	@Input() titleIconSize: string = "xl";
	@Input() itemsCount: number = 0;
	@Input() mode: "add" | "edit" = "add";
  @Input() isReorder:boolean = false;
	@Output() addNoteClicked = new EventEmitter<string>();
	@Output() addRowClicked = new EventEmitter<void>();
	@Output() deleteRowClicked = new EventEmitter<number>();
	@Output() deleteCatalogClicked = new EventEmitter<number | string>();
	@Output() usageTypeChanged = new EventEmitter<number>();
	public currentPatientVisit: VisitViewModel;
	public isLoading: boolean = false;
	constructor(
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
    private opdRequestStateService: OPDRequestStateService,
	) {
		super();
	}

	ngOnInit(): void {
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if(res) {
        this.currentPatientVisit = res;
      }
    })
		this.getEnumData();
	}

	listRadio: IRadio[];

	public getEnumData() {
		this.sharedWrapperService
			.getEnumType({
				enum_type: EnumTypesApiEnum.PATIENT_ORDER_MEDICATION_TYPES
			})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.listRadio = response.map(row => ({
						label: String(row.value),
						value: row.id
					}));

					this.listRadio[0].checked = true;

					this.usageTypeChangeHandler(this.listRadio[0]);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public addRow() {
		this.addRowClicked.emit();
	}

	public deleteRow(index: number) {
		this.deleteRowClicked.emit(index);
	}

	public removeCatalog() {
		this.deleteCatalogClicked.emit(this.catalogId);
	}

	public printCatalogOrder() {}

	public usageTypeChangeHandler(data: any) {
		this.usageTypeChanged.emit(data.value);
	}
}
