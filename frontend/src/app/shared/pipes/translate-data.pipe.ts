import { Pipe, PipeTransform, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';

@Pipe({
  name: 'translateData',
	standalone: true,
  pure: false
})
export class TranslateDataPipe implements PipeTransform, OnDestroy {
  private currentLang: string;
  private langSubscription: Subscription;
  private enName: string = '';
  private localName: string = '';
  private displayName: string = '';

  constructor(private translocoService: TranslocoService) {
    this.currentLang = this.translocoService.getActiveLang();
    this.langSubscription = this.translocoService.langChanges$.subscribe(lang => {
      this.currentLang = lang;
      this.updateDisplayName();
    });
  }

  transform(enName: string | undefined, localName: string | undefined): string {
    // Store the names to use in updateDisplayName
    this.enName = enName ?? "-";
    this.localName = localName ?? "-";

    // Update the display name based on the current language
    this.displayName = this.getDisplayName(this.enName, this.localName);
    return this.displayName;
  }

  ngOnDestroy() {
    if (this.langSubscription) {
      this.langSubscription.unsubscribe();
    }
  }

  private updateDisplayName() {
    // Update the display name when the language changes
    this.displayName = this.getDisplayName(this.enName, this.localName);
  }

  private getDisplayName(enName: string, localName: string): string {
    // Replace 'en' with your actual locale identifier for English
    return this.currentLang === 'en' ? (enName || localName) : (localName || enName);
  }
}
