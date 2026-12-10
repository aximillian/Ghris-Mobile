import React from "react";
import {
  View,
  FlatList,
  SectionList,
  RefreshControl,
  StyleSheet,
} from "react-native";
import SkeletonCards from "./SkeletonCards";
import EmptyState from "./EmptyState";
import FormMessage from "./FormMessage";
import ListFooter from "./ListFooter";
import Button from "./Button";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, SCREEN_MARGIN} from "../../theme/spacing";
import {surface} from "../../theme/commonStyles";

// Kunci baris dari ID data.
function keyOf(item) {
  return String(item.id);
}

// Daftar berhalaman dengan skeleton, refresh, load more, dan isi kosong.
function PagedList(props) {
  const theme = useAppTheme();
  const list = props.list;

  if (list.isLoading) {
    return (
      <SkeletonCards
        count={props.skeletonCount || 4}
        lines={props.skeletonLines || 1}
      />
    );
  }

  // Gagal muat ulang: isi lama tetap tampil, pesan di atasnya.
  let header = props.header || null;
  if (list.loadError && list.items.length > 0) {
    header = (
      <View>
        <FormMessage message={list.loadError} />
        <Button
          title="Try again"
          variant="tertiary"
          size="small"
          onPress={list.retry}
          style={styles.retry}
        />
        {props.header}
      </View>
    );
  }

  let empty = (
    <EmptyState
      icon={props.emptyIcon}
      title={props.emptyTitle}
      message={props.emptyMessage}
      actionTitle={props.emptyActionTitle}
      onAction={props.onEmptyAction}
    />
  );
  if (list.loadError) {
    empty = (
      <EmptyState
        icon="cloud-alert"
        title={list.loadError}
        actionTitle="Try again"
        onAction={list.retry}
      />
    );
  }

  const footer = (
    <ListFooter
      loading={list.isLoadingMore}
      error={list.moreError}
      hasItems={list.items.length > 0}
      hasMore={list.hasMore}
      onRetry={list.loadMore}
    />
  );

  let onRefresh = list.refresh;
  if (props.onRefresh) {
    onRefresh = props.onRefresh;
  }
  const refreshControl = (
    <RefreshControl
      refreshing={list.isRefreshing}
      onRefresh={onRefresh}
      colors={[theme.primaryBlue]}
      tintColor={theme.primaryBlue}
    />
  );

  // Load more berhenti selama masih ada pesan gagal di footer.
  function handleEndReached() {
    if (!list.moreError) {
      list.loadMore();
    }
  }

  if (props.sections) {
    return (
      <SectionList
        sections={props.sections}
        renderItem={props.renderItem}
        renderSectionHeader={props.renderSectionHeader}
        stickySectionHeadersEnabled={false}
        keyExtractor={keyOf}
        contentContainerStyle={styles.content}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={footer}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        refreshControl={refreshControl}
      />
    );
  }

  return (
    <FlatList
      ref={props.listRef}
      data={list.items}
      renderItem={props.renderItem}
      keyExtractor={keyOf}
      contentContainerStyle={styles.content}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      ListFooterComponent={footer}
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.5}
      refreshControl={refreshControl}
      onScroll={props.onScroll}
      scrollEventThrottle={100}
      onContentSizeChange={props.onContentSizeChange}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    ...surface.content(),
    padding: SCREEN_MARGIN,
    flexGrow: 1,
  },
  retry: {
    alignSelf: "flex-start",
    marginTop: -SPACING.sm,
    marginBottom: SPACING.sm,
  },
});

export default PagedList;
