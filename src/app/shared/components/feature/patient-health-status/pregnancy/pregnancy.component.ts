import { finalize } from "rxjs/operators";

import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientPregnancyViewModel } from "@shared/models/view/patient-pregnancy.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { MatDialog } from "@angular/material/dialog";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";

@Component({
	selector: "app-pregnancy",
	templateUrl: "./pregnancy.component.html",
	styleUrls: ["./pregnancy.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class PregnancyComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() patientId: string;
	@Input() showHeader = true;
	@Input() isReload: boolean = false;
	@Output() editPregnancyIndividual = new EventEmitter<{
		index: number | null;
		data: PatientPregnancyViewModel;
	}>();

	pregnancyData: PatientPregnancyViewModel[];
	isLoading = true;
	pregnantChipsetList: IChipSet[][] = [];

	constructor(
		private noteAlertStateService: NoteAlertStateService,
		private patientHealthStatusWrapperService: PatientHealthStatusWrapperService,
		private utilityService: UtilityService,
    private translocoService: TranslocoService,
    private matDialog : MatDialog
	) {
		super();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (
			changes &&
			changes["patientId"] &&
			!changes["patientId"].firstChange &&
			changes["patientId"]?.currentValue !== changes["patientId"]?.previousValue
		) {
			this.patientId = changes["patientId"].currentValue;
			this.getPatientPregnancyData();
		}

		if (changes && changes["isReload"] && !changes["isReload"].firstChange) {
			this.getPatientPregnancyData();
		}
	}

	ngOnInit() {
		this.handleDrawerEvent();
		this.getPatientPregnancyData();
	}

	handleDrawerEvent() {
		this.noteAlertStateService.onClickDrawerToggle$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.patientId = response.patientId;
				this.getPatientPregnancyData();
			}
		});
	}

  onEditPregnancyIndividual(index: number, data: PatientPregnancyViewModel){
		this.editPregnancyIndividual.emit({index: index, data: data});
  }

  openDeleteModal(pregnancyId: number) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: "400px",
				data: {
					description: this.translocoService.selectTranslate(
						"delete_pregnancy_confirmation_msg",
						{},
						"shared"
					),
					title: this.translocoService.selectTranslate("delete_pregnancy", {}, "shared"),
					deleteActionCallback: () => this.onRemovePregnancyIndividual(pregnancyId),
					successMsg: this.translocoService.translate("delete_pregnancy_success_msg", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
          this.getPatientPregnancyData();
				}
			});
	}

  onRemovePregnancyIndividual(pregnancyId: number){
    let payload = { deletedItems: [pregnancyId], pregnancyStatus: false };
		return this.patientHealthStatusWrapperService.removePatientPregnancy(this.patientId, payload);
	};

	getPatientPregnancyData() {
		if (!this.patientId) {
			return;
		}
		this.isLoading = true;
		this.patientHealthStatusWrapperService
			.getPatientPregnancyDetails(this.patientId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					if (!response) return;
          this.pregnancyData = response.items;
          this.pregnantChipsetList = [];
          response.items.forEach(item => {
            let individualChipsetList: IChipSet[] = [];
          
            if (item.isPregnant) {
              individualChipsetList.push({ id: "Pregnant", value: "Pregnant" });
            }
            if (item.isBreastfeeding) {
              individualChipsetList.push({ id: "Breastfeeding", value: "Breastfeeding" });
            }
            this.pregnantChipsetList.push(individualChipsetList);
          });
					
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
