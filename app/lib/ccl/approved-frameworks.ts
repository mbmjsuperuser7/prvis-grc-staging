// Routes for the reviewed workbook-derived catalogues. Other frameworks keep
// their existing source inventories until their task catalogues are approved.
export const approvedFrameworks: Record<string, { label: string; href: string; workbookHref: string }> = {
  'iso-27001': { label: 'ISO27001', href: '/admin/ccl/iso-27001', workbookHref: '/admin/ccl/iso-27001?download=workbook' },
  gdpr: { label: 'GDPR', href: '/admin/ccl/gdpr', workbookHref: '/admin/ccl/gdpr?download=workbook' },
  soc2: { label: 'SOC 2', href: '/admin/ccl/soc2', workbookHref: '/admin/ccl/soc2?download=workbook' },
}
