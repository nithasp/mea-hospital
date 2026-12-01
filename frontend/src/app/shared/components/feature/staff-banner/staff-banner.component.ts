import { AfterViewInit, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { IsEmptyPipe } from '@shared/pipes/is-empty.pipe';
import { ChipSetComponent } from '@ui/chips/chip-set/chip-set.component';
import { ChipStatusComponent } from '@ui/chips/chip-status/chip-status.component';
import { ProfileHeaderComponent } from '@layout/profile-header/profile-header.component';
import { AvatarComponent } from '@ui/avatar/avatar.component';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { BaseComponent } from '@shared/components/base/base.component';
import { CompanyWrapperService } from '@shared/services/local-services/wrapper/company-wrapper.service';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { CompanyViewModel } from '@shared/models/view/company.view';
import { StaffBasicInfoViewModel } from '@shared/models/view/staff.view';
import { finalize, switchMap } from 'rxjs';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { PersonComponent } from '@shared/components/wrapper/person/person.component';
import { IChipSet } from '@ui/chips/chips.interfaces';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';

@Component({
  selector: 'app-staff-banner',
  standalone: true,
  templateUrl: './staff-banner.component.html',
  styleUrls: ['./staff-banner.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }],
  imports: [
    CommonModule,
    TranslocoModule,
    ButtonComponent,
    IconComponent,
    IsEmptyPipe,
    ChipSetComponent,
    ChipStatusComponent,
    ProfileHeaderComponent,
    AvatarComponent,
    PersonComponent,
    IsEmptyPipe,
    LoaderContentComponent
  ]
})
export class StaffBannerComponent extends BaseComponent implements OnInit, AfterViewInit {
  @Output() staffBannerResponse: EventEmitter<{ compantDetails: CompanyViewModel, staffDetails: StaffBasicInfoViewModel }> = new EventEmitter<{ compantDetails: CompanyViewModel, staffDetails: StaffBasicInfoViewModel }>();
  @Input() staffUID: string;

  public statusEnum = StatusEnum;
  public companyDetails: CompanyViewModel;
  public staffDetails: StaffBasicInfoViewModel = {} as StaffBasicInfoViewModel;
  public isLoading = false;
  public specializationValue: IChipSet[] = [];

  constructor(
    private utilityService: UtilityService,
    private sharedWrapperService: SharedWrapperService,
    private companyWrapperService: CompanyWrapperService,
    private staffWrapperService: StaffWrapperService,
  ) {
    super();
  }

  ngOnInit() {
  }

  ngAfterViewInit(): void {
    this.loadStaffData();
  }

  public loadStaffData() {
    this.isLoading = true;
    this.companyWrapperService
      .getFirstCompanyDetails()
      .pipe(
        this.pickFirstOrUntil(),
        switchMap(response => {
          this.companyDetails = response;
          return this.staffWrapperService.getStaff(this.companyDetails?.idUlid as string, this.staffUID as string);
        }),
      )
      .subscribe({
        next: response => {
          this.staffDetails = response;
          this.formatSpecialization();
          this.staffBannerResponse.emit({ compantDetails: this.companyDetails, staffDetails: response });
          this.isLoading = false;
        },
        error: err => this.utilityService.displayErrorSnackbar(err)
      });
  }

  private formatSpecialization() {
    const value = this.staffDetails.staffPostions?.map(_x => _x.specialization?.map(_y => _y.staffAttributeValue)).flat() ?? [];
    value.forEach((each, index) => {
      this.specializationValue.push({
        id: index,
        value: each
      })
    });
  }

}
