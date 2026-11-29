import React, { useState } from "react";
import { View, Text, Image, TouchableOpacity, ActivityIndicator, StyleSheet } from "react-native";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import { COLORS, SPACING, RADIUS } from "../styles/theme";

export default function ImagePreview({
  originalUri,
  annotatedUri,
  loading,
  onClear,
  onTakePhoto,
  onChoosePhoto
}) {
  const [activeTab, setActiveTab] = useState("annotated"); // 'annotated' or 'original'

  const displayedUri = activeTab === "annotated" && annotatedUri ? annotatedUri : originalUri;

  const handleShare = async () => {
    if (!annotatedUri) return;

    try {
      if (annotatedUri.startsWith("data:")) {
        // Convert base64 data URI to temporary local file for sharing
        const base64Data = annotatedUri.split(",")[1];
        const tempUri = `${FileSystem.cacheDirectory}yolo_detection_${Date.now()}.jpg`;
        await FileSystem.writeAsStringAsync(tempUri, base64Data, {
          encoding: FileSystem.EncodingType.Base64,
        });
        await Sharing.shareAsync(tempUri);
      } else {
        await Sharing.shareAsync(annotatedUri);
      }
    } catch (err) {
      console.warn("Share error:", err);
    }
  };

  // If no image is selected and not loading, show a centered AI Viewfinder card
  if (!originalUri && !annotatedUri && !loading) {
    return (
      <View style={styles.card}>
        <View style={styles.emptyWrapper}>
          {/* High-tech targeting reticle corners */}
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />

          <View style={styles.cameraCircle}>
            <Text style={styles.cameraIcon}>📸</Text>
          </View>

          <Text style={styles.emptyTitle}>AI Camera & YOLO Viewfinder</Text>
          <Text style={styles.emptySubtext}>
            Capture a live photo or choose an image from your gallery to detect Isaac
          </Text>

          {(onTakePhoto || onChoosePhoto) && (
            <View style={styles.emptyActionRow}>
              {onTakePhoto && (
                <TouchableOpacity style={styles.emptyBtnPrimary} onPress={onTakePhoto}>
                  <Text style={styles.emptyBtnText}>📷 Open Camera</Text>
                </TouchableOpacity>
              )}
              {onChoosePhoto && (
                <TouchableOpacity style={styles.emptyBtnSecondary} onPress={onChoosePhoto}>
                  <Text style={styles.emptyBtnText}>🖼️ Choose Photo</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      {/* Tab Switcher if annotated result exists */}
      {annotatedUri && (
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={[styles.tab, activeTab === "annotated" && styles.tabActive]}
            onPress={() => setActiveTab("annotated")}
          >
            <Text style={[styles.tabText, activeTab === "annotated" && styles.tabTextActive]}>
              🎯 YOLO Detection
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === "original" && styles.tabActive]}
            onPress={() => setActiveTab("original")}
          >
            <Text style={[styles.tabText, activeTab === "original" && styles.tabTextActive]}>
              📷 Original Photo
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Image Container */}
      <View style={styles.imageWrapper}>
        {displayedUri ? (
          <Image
            source={{ uri: displayedUri }}
            style={styles.image}
            resizeMode="contain"
          />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>No image selected</Text>
          </View>
        )}

        {/* Loading Overlay */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={COLORS.primaryLight} />
            <Text style={styles.loadingText}>Running YOLO Inference...</Text>
            <Text style={styles.loadingSubtext}>Recognizing Isaac in photo</Text>
          </View>
        )}
      </View>

      {/* Action Footer */}
      <View style={styles.actionRow}>
        {annotatedUri && (
          <TouchableOpacity style={styles.btnShare} onPress={handleShare}>
            <Text style={styles.btnShareText}>💾 Save / Share Result</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.btnClear} onPress={onClear} disabled={loading}>
          <Text style={styles.btnClearText}>✕ Clear</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.sm,
    overflow: "hidden",
  },
  tabsRow: {
    flexDirection: "row",
    backgroundColor: COLORS.surfaceLight,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm + 2,
    alignItems: "center",
  },
  tabActive: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textMuted,
  },
  tabTextActive: {
    color: COLORS.text,
  },
  imageWrapper: {
    width: "100%",
    height: 320,
    backgroundColor: "#0B0F19",
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  loadingSubtext: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  btnShare: {
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.sm,
  },
  btnShareText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.text,
  },
  btnClear: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
  },
  btnClearText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  // Empty State Viewfinder Styles
  emptyWrapper: {
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.md,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    backgroundColor: "rgba(15, 23, 42, 0.6)",
  },
  corner: {
    position: "absolute",
    width: 22,
    height: 22,
    borderColor: COLORS.accent,
  },
  cornerTL: {
    top: 14,
    left: 14,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  cornerTR: {
    top: 14,
    right: 14,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  cornerBL: {
    bottom: 14,
    left: 14,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  cornerBR: {
    bottom: 14,
    right: 14,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  cameraCircle: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.full,
    backgroundColor: "rgba(79, 70, 229, 0.15)",
    borderWidth: 2,
    borderColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.md,
  },
  cameraIcon: {
    fontSize: 32,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.text,
    textAlign: "center",
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: "center",
    maxWidth: 280,
    lineHeight: 18,
    marginBottom: SPACING.md,
  },
  emptyActionRow: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  emptyBtnPrimary: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  emptyBtnSecondary: {
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  emptyBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.text,
  },
});
