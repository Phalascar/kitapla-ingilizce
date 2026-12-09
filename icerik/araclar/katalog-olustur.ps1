param([string]$Dl, [string]$Out)
$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding $false
function Save-Text($path, $text) { [System.IO.File]::WriteAllText($path, $text, $utf8) }

# ---------- CEFR word list ----------
$rank = @{ 'A1'=1; 'A2'=2; 'B1'=3; 'B2'=4; 'C1'=5; 'C2'=6 }
$lvlName = @{ 1='A1'; 2='A2'; 3='B1'; 4='B2'; 5='C1'; 6='C2' }
$dict = @{}
foreach ($f in @("$Dl\cefrj.csv", "$Dl\c1c2.csv")) {
  foreach ($row in (Import-Csv $f -Encoding UTF8)) {
    $r = $rank[$row.CEFR.Trim()]; if (-not $r) { continue }
    foreach ($h in ($row.headword -split '/')) {
      $w = ($h -replace '\(.*?\)', '').Trim().ToLower()
      if ($w -and $w -notmatch ' ') { if (-not $dict.ContainsKey($w) -or $dict[$w] -gt $r) { $dict[$w] = $r } }
    }
  }
}
$irr = @{ was='be';were='be';been='be';is='be';am='be';are='be';had='have';has='have';did='do';does='do';done='do';went='go';gone='go';
  saw='see';seen='see';came='come';said='say';made='make';took='take';taken='take';got='get';gave='give';given='give';ran='run';ate='eat';
  eaten='eat';found='find';told='tell';thought='think';knew='know';known='know';felt='feel';left='leave';brought='bring';began='begin';
  begun='begin';sat='sit';stood='stand';fell='fall';fallen='fall';held='hold';kept='keep';met='meet';wrote='write';written='write';
  children='child';men='man';women='woman';feet='foot';teeth='tooth';mice='mouse';better='good';best='good';worse='bad';worst='bad';
  slept='sleep';flew='fly';flown='fly';drank='drink';swam='swim';sang='sing';caught='catch';taught='teach';bought='buy';built='build';
  heard='hear';lost='lose';paid='pay';sold='sell';sent='send';spent='spend';won='win';woke='wake';wore='wear';threw='throw';grew='grow';
  drew='draw';drove='drive';rode='ride';rose='rise';broke='break';chose='choose';forgot='forget';hid='hide';bit='bite';shook='shake';
  stole='steal';fought='fight';lay='lie';laid='lay';led='lead';meant='mean';understood='understand';became='become';leapt='leap' }
function Get-Rank($w) {
  if ($w.EndsWith("n't")) { $b = $w.Substring(0, $w.Length-3); if ($b -eq 'ca') { $b='can' } elseif ($b -eq 'wo') { $b='will' } elseif ($b -eq 'sha') { $b='shall' }; $w = $b }
  $w = $w -replace "'(s|ll|re|ve|d|m)$", ''
  $w = $w.Trim("'")
  if ($irr.ContainsKey($w)) { $w = $irr[$w] }
  $c = @($w)
  if ($w -match 'ies$') { $c += ($w -replace 'ies$','y') }
  if ($w -match 'es$')  { $c += ($w -replace 'es$','') }
  if ($w -match 's$')   { $c += ($w -replace 's$','') }
  if ($w -match 'ied$') { $c += ($w -replace 'ied$','y') }
  if ($w -match 'ed$')  { $c += ($w -replace 'ed$',''); $c += ($w -replace 'd$',''); $c += ($w -replace '(.)\1ed$','$1') }
  if ($w -match 'ing$') { $c += ($w -replace 'ing$',''); $c += ($w -replace 'ing$','e'); $c += ($w -replace '(.)\1ing$','$1') }
  if ($w -match 'est$') { $c += ($w -replace 'est$',''); $c += ($w -replace '(.)\1est$','$1'); $c += ($w -replace 'iest$','y') }
  if ($w -match 'er$')  { $c += ($w -replace 'er$',''); $c += ($w -replace '(.)\1er$','$1'); $c += ($w -replace 'ier$','y') }
  if ($w -match 'ly$')  { $c += ($w -replace 'ly$',''); $c += ($w -replace 'ily$','y') }
  $best = @(0, $w)
  foreach ($x in $c) { if ($dict.ContainsKey($x) -and ($best[0] -eq 0 -or $dict[$x] -lt $best[0])) { $best = @($dict[$x], $x) } }
  return $best
}

# ---------- Stories ----------
function Read-Index($readme) {
  $map = @{}
  foreach ($line in (Get-Content $readme -Encoding UTF8)) {
    if ($line -match '^(\d{4}) \| \[(.*)\]\((.*?)\) \| (.*)$') {
      $lic = $Matches[4]; $licName = if ($lic -match '\[(.*?)\]\((.*?)\)') { $Matches[1] + ' ' + ($(if ($Matches[2] -match '/(\d\.\d)/') { $Matches[1] } else { '' })) } else { $lic.Trim() }
      $map[$Matches[1]] = @{ url = $Matches[3]; license = $licName.Trim() }
    }
  }
  return $map
}

$catalog = New-Object System.Collections.ArrayList
$skipped = 0
$sources = @(
  @{ key='storyweaver'; name='StoryWeaver (Pratham Books)'; dir=(Get-ChildItem "$Dl\pb" -Directory)[0].FullName + '\en' },
  @{ key='african-storybook'; name='African Storybook'; dir=(Get-ChildItem "$Dl\asp" -Directory)[0].FullName + '\en' }
)
foreach ($s in $sources) {
  $index = Read-Index "$($s.dir)\README.md"
  $dest = Join-Path $Out "kitaplar\$($s.key)"; New-Item -ItemType Directory -Force $dest | Out-Null
  foreach ($file in (Get-ChildItem $s.dir -Filter '*.md' | Where-Object { $_.Name -match '^\d{4}_' } | Sort-Object Name)) {
    $id = $file.Name.Substring(0,4)
    $raw = [System.IO.File]::ReadAllText($file.FullName, $utf8)
    $meta = @{}
    foreach ($m in [regex]::Matches($raw, '(?m)^\* (License|Text|Illustration|Translation|Language): (.*)$')) { $meta[$m.Groups[1].Value] = $m.Groups[2].Value.Trim() }
    $lic = if ($index.ContainsKey($id)) { $index[$id].license } else { $meta['License'] }
    if ($lic -match 'NC') { $skipped++; continue }          # ticari kullanima kapali hikayeleri alma
    $title = if ($raw -match '(?m)^# (.+)$') { $Matches[1].Trim() } else { $file.BaseName }
    $body = ($raw -replace '(?m)^# .*$', '' -replace '(?ms)^\* License:.*', '')
    $pages = @(($body -split '(?m)^##\s*$') | Where-Object { $_.Trim() -ne '' })
    $text = ($pages -join ' ').Trim()
    $tokens = @([regex]::Matches($text.ToLower().Replace([char]0x2019,"'"), "[a-z]+(?:'[a-z]+)?") | ForEach-Object { $_.Value })
    if ($tokens.Count -lt 20) { $skipped++; continue }
    $sentences = @([regex]::Split($text, '[.!?]+[”"'']?\s') | Where-Object { $_ -match '[A-Za-z]' })
    $avgSent = [Math]::Round($tokens.Count / [Math]::Max(1, $sentences.Count), 1)
    # ozel isimleri ayikla: metinde hic kucuk harfle gecmeyen kelimeler
    $lowerSet = @{}; foreach ($m in [regex]::Matches($text, "\b[a-z]+\b")) { $lowerSet[$m.Value] = 1 }
    $names = @{}; foreach ($m in [regex]::Matches($text, "\b[A-Z][a-z]+\b")) { $lw = $m.Value.ToLower(); if (-not $lowerSet.ContainsKey($lw)) { $names[$lw] = 1 } }
    $cnt = @{1=0;2=0;3=0;4=0;5=0;6=0}; $unknown = 0; $nameCount = 0; $hard = @{}
    foreach ($t in $tokens) {
      $res = Get-Rank $t
      if ($res[0] -eq 0) {
        if ($names.ContainsKey($res[1])) { $nameCount++; continue }
        $unknown++; if ($res[1].Length -gt 3) { $hard[$res[1]] = 3.5 }
      }
      else { $cnt[$res[0]]++; if ($res[0] -ge 3) { $hard[$res[1]] = $res[0] } }
    }
    $known = [Math]::Max(1, $tokens.Count - $unknown - $nameCount)
    $cum = 0; $vocab = 5
    foreach ($r in 1..4) { $cum += $cnt[$r]; if (($cum / $known) -ge 0.95) { $vocab = $r; break } }
    $lenS  = if ($tokens.Count -lt 300) {1} elseif ($tokens.Count -lt 800) {2} elseif ($tokens.Count -lt 2000) {3} else {4}
    $sentS = if ($avgSent -lt 8) {1} elseif ($avgSent -lt 11) {2} elseif ($avgSent -lt 15) {3} else {4}
    $score = [Math]::Round(0.5*$vocab + 0.25*$lenS + 0.25*$sentS, [MidpointRounding]::AwayFromZero)
    if (($unknown / $tokens.Count) -gt 0.10) { $score++ }
    $score = [Math]::Max(1, [Math]::Min(4, $score))
    $hardList = @($hard.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 8 | ForEach-Object { $_.Key })
    $slug = $file.BaseName.Substring(5); if ($slug.Length -gt 30) { $slug = $slug.Substring(0,30).TrimEnd('-') }
    $destName = "$id-$slug.md"
    Copy-Item $file.FullName (Join-Path $dest $destName)
    [void]$catalog.Add([ordered]@{
      id = "$($s.key)-$id"; kaynak = $s.name; baslik = $title; seviye = $lvlName[[int]$score]; seviyeTuru = 'tahmini (otomatik)';
      kelimeSayisi = $tokens.Count; sayfaSayisi = $pages.Count; ortalamaCumleUzunlugu = $avgSent;
      onceOgretilecekKelimeler = $hardList; yazar = $meta['Text']; cizer = $meta['Illustration']; cevirmen = $meta['Translation'];
      lisans = $lic; orijinalSayfa = $(if ($index.ContainsKey($id)) { $index[$id].url } else { '' });
      dosya = "kitaplar/$($s.key)/$destName"; format = 'markdown (## = yeni sayfa)'
    })
  }
}

# ---------- Project Gutenberg (orijinal klasikler) ----------
$gLevels = [ordered]@{ 14640='A1'; 14838='A2'; 11339='A2'; 11757='B1'; 2591='B1'; 1597='B1'; 55='B1'; 500='B1'; 1448='B1'; 271='B1';
  11='B2'; 16='B2'; 2781='B2'; 113='B2'; 236='B2'; 120='B2'; 45='B2'; 74='B2'; 46='B2'; 289='B2'; 103='B2'; 215='B2'; 910='B2';
  35='B2'; 36='B2'; 1661='B2'; 244='B2'; 2097='B2'; 108='B2'; 43='B2'; 514='B2'; 844='B2'; 1952='B2';
  64317='C1'; 84='C1'; 345='C1'; 1342='C1'; 1260='C1'; 174='C1'; 521='C1'; 829='C1'; 1400='C1'; 158='C1'; 161='C1'; 105='C1';
  768='C1'; 730='C1'; 766='C1'; 3825='C1'; 1184='C1'; 2814='C1'; 25344='C1'; 76='C1';
  98='C2'; 2701='C2'; 2600='C2'; 219='C2' }
$gbooks = @{}
foreach ($f in @("$Dl\gutendex.json", "$Dl\gutendex2.json")) {
  foreach ($b in (Get-Content $f -Raw -Encoding UTF8 | ConvertFrom-Json).results) { $gbooks[[int]$b.id] = $b }
}
foreach ($entry in @($gLevels.GetEnumerator())) {
  $gid = [int]$entry.Key; $glvl = $entry.Value
  $b = $gbooks[$gid]; if (-not $b -or $b.copyright) { continue }
  $title = ($b.title -replace '\s*:\s*\$b\s*', ': ')
  $author = if ($b.authors.Count) { $b.authors[0].name } else { '' }
  [void]$catalog.Add([ordered]@{
    id = "gutenberg-$gid"; kaynak = 'Project Gutenberg'; baslik = $title; seviye = $glvl;seviyeTuru = 'elle (orijinal metin; AI ile sadelestirilmeye uygun)';
    yazar = $author; lisans = 'Public Domain (ABD; yazar 70+ yil once vefat)'; indirmeSayisi = $b.download_count;
    orijinalSayfa = "https://www.gutenberg.org/ebooks/$gid"; metinLinki = "https://www.gutenberg.org/ebooks/$gid.txt.utf-8";
    epubLinki = "https://www.gutenberg.org/ebooks/$gid.epub3.images"; format = 'link (uygulama ilk acilista indirir)'
  })
}

# ---------- Write outputs ----------
$order = @{ 'A1'=1; 'A2'=2; 'B1'=3; 'B2'=4; 'C1'=5; 'C2'=6 }
$sorted = @($catalog | Sort-Object @{e={$order[$_.seviye]}}, @{e={$_.kaynak}}, @{e={$_.baslik}})
Save-Text (Join-Path $Out 'kitaplar\katalog.json') ($sorted | ConvertTo-Json -Depth 5)
$csv = $sorted | ForEach-Object { [pscustomobject]@{ seviye=$_.seviye; baslik=$_.baslik; kaynak=$_.kaynak; yazar=$_.yazar; lisans=$_.lisans; kelime=$_.kelimeSayisi; sayfa=$_.sayfaSayisi; dosya_veya_link=$(if ($_.dosya) { $_.dosya } else { $_.orijinalSayfa }) } }
$csvText = ($csv | ConvertTo-Csv -NoTypeInformation) -join "`r`n"
[System.IO.File]::WriteAllText((Join-Path $Out 'kitaplar\katalog.csv'), $csvText, (New-Object System.Text.UTF8Encoding $true))
$wl = Join-Path $Out 'kelime-listeleri'; New-Item -ItemType Directory -Force $wl | Out-Null
Copy-Item "$Dl\cefrj.csv" "$wl\cefrj-vocabulary-profile-1.5.csv"; Copy-Item "$Dl\c1c2.csv" "$wl\octanove-vocabulary-profile-c1c2-1.0.csv"

"skipped(NC or too short)=$skipped total=$($sorted.Count)"
$sorted | Group-Object kaynak | ForEach-Object { "{0}: {1}" -f $_.Name, $_.Count }
$sorted | Group-Object seviye | ForEach-Object { "{0}: {1}" -f $_.Name, $_.Count }
