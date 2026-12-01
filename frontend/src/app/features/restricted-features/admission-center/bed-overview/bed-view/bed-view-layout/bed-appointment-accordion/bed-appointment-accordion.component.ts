import { Component, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MODAL_WIDTH_SM } from '@shared/constants/utility';
import { AdmitRequestSeverityEnum, AdmitRequestStatusEnum, AdmitRequestTypeEnum } from '@shared/enums/admit-request.enum';
import { AdmitRequestViewModel } from '@shared/models/view/admit-request.view';
import { IChipSet } from '@ui/chips/chips.interfaces';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";
import { AdmitRequestWrapperService } from '@shared/services/local-services/wrapper/admit-request-wrapper.service';
import { BaseComponent } from '@shared/components/base/base.component';

@Component({
  selector: 'app-bed-appointment-accordion',
  templateUrl: './bed-appointment-accordion.component.html',
  styleUrls: ['./bed-appointment-accordion.component.scss']
})
export class BedAppointmentAccordionComponent extends BaseComponent {

  @Input() isEdit: boolean;
  @Input() admitRequestDetails: AdmitRequestViewModel;
  public statusEnum = StatusEnum;
  public admitRequestStatusEnum = AdmitRequestStatusEnum;
  public admitRequestTypeEnum = AdmitRequestTypeEnum;
  public admitRequestSeverityEnum = AdmitRequestSeverityEnum;

  constructor(
    private matDialog: MatDialog,
    private admitRequestWrapperService: AdmitRequestWrapperService
  ) {
    super()

  }

  public get wardName(): IChipSet[] {
    return this.admitRequestDetails.ward_infos.map((_x) => { return { id: _x.ward.id, value: _x.ward.ward_name } });
  }

  public get roomTypeName(): IChipSet[] {
    return this.admitRequestDetails.room_types.map((_x) => { return { id: _x.id, value: _x.room_type } });
  }

  public openPrintModal() {
		const dialogRef = this.matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printVisitSummaryReport,
				filters: {
					visitUUID: this.admitRequestDetails.visit_uuid,
				}
			}
		});

    dialogRef
    .afterOpened()
    .pipe(this.pickFirstOrUntil())
    .subscribe(res => dialogRef.componentInstance.previewSelectedPDF());
	}

  public printVisitSummaryReport = (filters: { visitUUID: string }) => {
    return this.admitRequestWrapperService.printVisitSummaryReport(filters);
  };
}
