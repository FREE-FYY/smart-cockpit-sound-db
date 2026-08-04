Attribute VB_Name = "modSoundDB"
Option Explicit

' ===== 主表列位（按当前修正版 Excel 实际列位） =====
Public Const COL_FULL_CODE As Long = 1      ' A 音效唯一编码（自动）
Public Const COL_FILE_NAME As Long = 2      ' B 音效文件命名（自动）
Public Const COL_L1_CODE As Long = 3        ' C 一级分类代码
Public Const COL_L1_NAME As Long = 4        ' D 一级分类（下拉）
Public Const COL_L2_CODE As Long = 5        ' E 二级分类代码
Public Const COL_L2_NAME As Long = 6        ' F 二级分类（下拉）
Public Const COL_L3_CODE As Long = 7        ' G 三级分类代码
Public Const COL_L3_NAME As Long = 8        ' H 三级分类（下拉）
Public Const COL_SPACE_CODE As Long = 9     ' I 空间代码
Public Const COL_SPACE_NAME As Long = 10    ' J 空间属性
Public Const COL_DYN_CODE As Long = 11      ' K 动态代码
Public Const COL_DYN_NAME As Long = 12      ' L 动态属性（下拉）
Public Const COL_BRAND_CODE As Long = 13    ' M 品牌代码
Public Const COL_BRAND_CN As Long = 14      ' N 品牌中文（下拉）
Public Const COL_BRAND_EN As Long = 15      ' O 品牌英文
Public Const COL_MODEL_CODE As Long = 16    ' P 车型代码
Public Const COL_MODEL_NAME As Long = 17    ' Q 车型名称
Public Const COL_INSTANCE As Long = 18      ' R 实例编号（自动）
Public Const COL_SOUND_NAME As Long = 19    ' S 音效名称
Public Const COL_PREFIX_HELPER As Long = 34 ' AH 编码前缀（辅助）

Public Function BuildPrefix(ByVal ws As Worksheet, ByVal rowNum As Long) As String
    Dim l1 As String, l2 As String, l3 As String
    Dim spaceCode As String, dynCode As String, brandCode As String, modelCode As String

    l1 = Trim(CStr(ws.Cells(rowNum, COL_L1_CODE).Value))
    l2 = Trim(CStr(ws.Cells(rowNum, COL_L2_CODE).Value))
    l3 = Trim(CStr(ws.Cells(rowNum, COL_L3_CODE).Value))
    spaceCode = Trim(CStr(ws.Cells(rowNum, COL_SPACE_CODE).Value))
    dynCode = Trim(CStr(ws.Cells(rowNum, COL_DYN_CODE).Value))
    brandCode = Trim(CStr(ws.Cells(rowNum, COL_BRAND_CODE).Value))
    modelCode = Trim(CStr(ws.Cells(rowNum, COL_MODEL_CODE).Value))

    If l1 = "" Or l2 = "" Or l3 = "" Or spaceCode = "" Or dynCode = "" Or brandCode = "" Then
        BuildPrefix = ""
        Exit Function
    End If

    BuildPrefix = l1 & l2 & l3 & "-" & spaceCode & "-" & dynCode & "-" & brandCode

    If modelCode <> "" Then
        BuildPrefix = BuildPrefix & "-" & modelCode
    End If
End Function

Public Function NextInstanceNumber(ByVal ws As Worksheet, ByVal prefix As String, Optional ByVal skipRow As Long = 0) As String
    Dim lastRow As Long, r As Long
    Dim fullCode As String, candidatePrefix As String, tail As String
    Dim maxNum As Long, numVal As Long

    If prefix = "" Then
        NextInstanceNumber = ""
        Exit Function
    End If

    lastRow = ws.Cells(ws.Rows.Count, COL_FULL_CODE).End(xlUp).Row
    maxNum = 0

    For r = 2 To lastRow
        If r <> skipRow Then
            fullCode = Trim(CStr(ws.Cells(r, COL_FULL_CODE).Value))
            If Len(fullCode) >= Len(prefix) + 3 Then
                If Left$(fullCode, Len(prefix) + 1) = prefix & "-" Then
                    tail = Right$(fullCode, 2)
                    If IsNumeric(tail) Then
                        numVal = CLng(tail)
                        If numVal > maxNum Then maxNum = numVal
                    End If
                End If
            End If
        End If
    Next r

    NextInstanceNumber = Format$(maxNum + 1, "00")
End Function

Public Sub UpdateRowCode(ByVal ws As Worksheet, ByVal rowNum As Long)
    Dim prefix As String, oldPrefix As String
    Dim instanceNum As String, fullCode As String
    Dim soundName As String, brandCn As String, modelName As String
    Dim spaceName As String, dynName As String

    prefix = BuildPrefix(ws, rowNum)
    oldPrefix = Trim(CStr(ws.Cells(rowNum, COL_PREFIX_HELPER).Value))

    ' 前缀不足时，清空依赖字段
    If prefix = "" Then
        ws.Cells(rowNum, COL_PREFIX_HELPER).ClearContents
        ws.Cells(rowNum, COL_INSTANCE).ClearContents
        ws.Cells(rowNum, COL_FULL_CODE).ClearContents
        ws.Cells(rowNum, COL_FILE_NAME).ClearContents
        Exit Sub
    End If

    ' 若前缀变化，则视为新组，重新分配实例号
    If oldPrefix <> prefix Then
        ws.Cells(rowNum, COL_INSTANCE).ClearContents
        ws.Cells(rowNum, COL_FULL_CODE).ClearContents
    End If

    instanceNum = Trim(CStr(ws.Cells(rowNum, COL_INSTANCE).Value))
    If instanceNum = "" Then
        instanceNum = NextInstanceNumber(ws, prefix, rowNum)
        ws.Cells(rowNum, COL_INSTANCE).Value = instanceNum
    ElseIf IsNumeric(instanceNum) Then
        instanceNum = Format$(CLng(instanceNum), "00")
        ws.Cells(rowNum, COL_INSTANCE).Value = instanceNum
    End If

    fullCode = prefix & "-" & instanceNum
    ws.Cells(rowNum, COL_PREFIX_HELPER).Value = prefix
    ws.Cells(rowNum, COL_FULL_CODE).Value = fullCode

    ' 自动文件命名：音效名称_品牌_车型_实例编号_空间_动态.wav
    soundName = Trim(CStr(ws.Cells(rowNum, COL_SOUND_NAME).Value))
    brandCn = Trim(CStr(ws.Cells(rowNum, COL_BRAND_CN).Value))
    modelName = Trim(CStr(ws.Cells(rowNum, COL_MODEL_NAME).Value))
    spaceName = Trim(CStr(ws.Cells(rowNum, COL_SPACE_NAME).Value))
    dynName = Trim(CStr(ws.Cells(rowNum, COL_DYN_NAME).Value))

    If soundName <> "" Then
        If brandCn = "" Then brandCn = "未知品牌"
        If modelName = "" Then modelName = "未知"
        If instanceNum = "" Then instanceNum = "00"
        If spaceName = "" Then spaceName = "未知空间"
        If dynName = "" Then dynName = "未知状态"

        ws.Cells(rowNum, COL_FILE_NAME).Value = soundName & "_" & brandCn & "_" & modelName & "_" & instanceNum & "_" & spaceName & "_" & dynName & ".wav"
    Else
        ws.Cells(rowNum, COL_FILE_NAME).ClearContents
    End If
End Sub

Public Sub RebuildAllCodes()
    Dim ws As Worksheet
    Dim lastRow As Long, r As Long

    Set ws = ThisWorkbook.Worksheets("音效数据库模板")
    lastRow = ws.Cells(ws.Rows.Count, COL_L1_NAME).End(xlUp).Row

    Application.ScreenUpdating = False
    Application.EnableEvents = False

    ' 不清空已有实例编号；仅补齐/修正格式与总编码
    For r = 2 To lastRow
        If Application.WorksheetFunction.CountA(ws.Rows(r)) > 0 Then
            Call UpdateRowCode(ws, r)
        End If
    Next r

    Application.EnableEvents = True
    Application.ScreenUpdating = True

    MsgBox "已完成全表编码重建。", vbInformation
End Sub

Public Sub ResetAndReassignAllInstanceNumbers()
    Dim ws As Worksheet
    Dim lastRow As Long, r As Long

    Set ws = ThisWorkbook.Worksheets("音效数据库模板")
    lastRow = ws.Cells(ws.Rows.Count, COL_L1_NAME).End(xlUp).Row

    Application.ScreenUpdating = False
    Application.EnableEvents = False

    For r = 2 To lastRow
        ws.Cells(r, COL_INSTANCE).ClearContents
        ws.Cells(r, COL_FULL_CODE).ClearContents
        ws.Cells(r, COL_PREFIX_HELPER).ClearContents
    Next r

    For r = 2 To lastRow
        If Application.WorksheetFunction.CountA(ws.Rows(r)) > 0 Then
            Call UpdateRowCode(ws, r)
        End If
    Next r

    Application.EnableEvents = True
    Application.ScreenUpdating = True

    MsgBox "已按当前数据重新分配全部实例编号。", vbInformation
End Sub
